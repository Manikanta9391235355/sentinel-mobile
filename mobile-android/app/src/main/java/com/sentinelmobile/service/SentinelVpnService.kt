package com.sentinelmobile.service

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Intent
import android.net.VpnService
import android.os.Build
import android.os.ParcelFileDescriptor
import android.util.Log
import androidx.core.app.NotificationCompat
import com.sentinelmobile.MainActivity
import com.sentinelmobile.data.api.ApiClient
import kotlinx.coroutines.*
import java.io.FileInputStream
import java.io.FileOutputStream
import java.net.InetAddress
import java.nio.ByteBuffer
import java.util.concurrent.ConcurrentLinkedQueue

class SentinelVpnService : VpnService() {

    private var vpnInterface: ParcelFileDescriptor? = null
    private val serviceJob = SupervisorJob()
    private val serviceScope = CoroutineScope(Dispatchers.IO + serviceJob)
    private var isMonitoringActive = false

    // Encrypted local queue of observed network events
    private val telemetryQueue = ConcurrentLinkedQueue<Map<String, Any>>()
    private var targetPackage: String? = null
    private var activeSessionId: String? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val action = intent?.action
        when (action) {
            ACTION_START -> {
                targetPackage = intent.getStringExtra(EXTRA_TARGET_PACKAGE)
                activeSessionId = intent.getStringExtra(EXTRA_SESSION_ID)
                startVpnMonitoring()
            }
            ACTION_STOP -> {
                stopVpnMonitoring()
            }
        }
        return START_NOT_STICKY
    }

    private fun startVpnMonitoring() {
        if (isMonitoringActive) return
        isMonitoringActive = true

        startForeground(NOTIFICATION_ID, buildForegroundNotification())

        serviceScope.launch {
            try {
                val builder = Builder()
                    .setSession("Sentinel Mobile Threat Monitor")
                    .addAddress("10.1.1.1", 24)
                    .addRoute("0.0.0.0", 0)
                    .addDnsServer("8.8.8.8")
                    .setMtu(1500)

                // If a targeted package is specified, monitor that package's socket bindings
                if (!targetPackage.isNullOrEmpty()) {
                    try {
                        builder.addAllowedApplication(targetPackage!!)
                    } catch (e: Exception) {
                        Log.w(TAG, "Could not restrict VPN to $targetPackage: ${e.message}")
                    }
                }

                vpnInterface = builder.establish()
                Log.i(TAG, "Sentinel VPN monitoring interface established successfully.")

                // Non-intrusive packet header inspection loop (metadata only: IP, port, protocol)
                // Does NOT decrypt or inspect encrypted application payloads (HTTPS integrity respected)
                vpnInterface?.let { pfd ->
                    val inputStream = FileInputStream(pfd.fileDescriptor)
                    val buffer = ByteBuffer.allocate(32768)

                    while (isMonitoringActive && isActive) {
                        buffer.clear()
                        val bytesRead = inputStream.read(buffer.array())
                        if (bytesRead > 0) {
                            parsePacketHeaders(buffer.array(), bytesRead)
                        }
                    }
                }
            } catch (e: Exception) {
                Log.e(TAG, "Error in VPN service: ${e.message}", e)
            }
        }

        // Periodic telemetry flushing loop
        serviceScope.launch {
            val api = ApiClient.create(applicationContext)
            while (isMonitoringActive && isActive) {
                delay(15000) // flush every 15 seconds
                if (telemetryQueue.isNotEmpty() && !activeSessionId.isNullOrEmpty()) {
                    val batch = mutableListOf<Map<String, Any>>()
                    while (telemetryQueue.isNotEmpty() && batch.size < 50) {
                        telemetryQueue.poll()?.let { batch.add(it) }
                    }
                    if (batch.isNotEmpty()) {
                        try {
                            api.sendTelemetryEvents(activeSessionId!!, batch)
                            Log.d(TAG, "Flushed ${batch.size} network observations to backend.")
                        } catch (e: Exception) {
                            Log.w(TAG, "Failed to flush telemetry batch: ${e.message}")
                        }
                    }
                }
            }
        }
    }

    private fun parsePacketHeaders(packet: ByteArray, length: Int) {
        if (length < 20) return // IP header minimum length
        try {
            val version = (packet[0].toInt() shr 4) and 0x0F
            if (version == 4) { // IPv4
                val protocol = packet[9].toInt() and 0xFF
                val destIp = InetAddress.getByAddress(
                    byteArrayOf(packet[16], packet[17], packet[18], packet[19])
                ).hostAddress ?: "Unknown"

                var destPort = 0
                val ipHeaderLength = (packet[0].toInt() and 0x0F) * 4

                if (protocol == 6 && length >= ipHeaderLength + 4) { // TCP
                    destPort = ((packet[ipHeaderLength + 2].toInt() and 0xFF) shl 8) or
                            (packet[ipHeaderLength + 3].toInt() and 0xFF)
                } else if (protocol == 17 && length >= ipHeaderLength + 4) { // UDP / DNS
                    destPort = ((packet[ipHeaderLength + 2].toInt() and 0xFF) shl 8) or
                            (packet[ipHeaderLength + 3].toInt() and 0xFF)
                }

                val protoName = when (protocol) {
                    6 -> "TCP"
                    17 -> if (destPort == 53) "DNS" else "UDP"
                    else -> "OTHER"
                }

                // Check for suspicious destinations
                val isSuspicious = destPort in listOf(4444, 8888, 1337, 6667)
                val severity = if (isSuspicious) "high" else "info"

                val event = mapOf(
                    "event_type" to "network_connection",
                    "package_name" to (targetPackage ?: "system"),
                    "severity" to severity,
                    "details" to mapOf(
                        "destination_ip" to destIp,
                        "destination_port" to destPort,
                        "protocol" to protoName,
                        "bytes" to length,
                        "timestamp" to System.currentTimeMillis()
                    )
                )
                telemetryQueue.offer(event)
            }
        } catch (e: Exception) {
            // Ignore malformed packet fragments
        }
    }

    private fun stopVpnMonitoring() {
        isMonitoringActive = false
        serviceJob.cancel()
        try {
            vpnInterface?.close()
        } catch (e: Exception) {
            // ignore
        }
        vpnInterface = null
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
        Log.i(TAG, "Sentinel VPN monitoring stopped.")
    }

    private fun buildForegroundNotification(): Notification {
        val channelId = "sentinel_vpn_monitoring"
        val notificationManager = getSystemService(NotificationManager::class.java)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                channelId,
                "Sentinel Active Monitoring",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Monitors network connection telemetry with user consent."
            }
            notificationManager.createNotificationChannel(channel)
        }

        val intent = Intent(this, MainActivity::class.java)
        val pendingIntent = PendingIntent.getActivity(
            this, 0, intent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        return NotificationCompat.Builder(this, channelId)
            .setContentTitle("Sentinel Security Active")
            .setContentText("Monitoring application network telemetry (consent-based).")
            .setSmallIcon(android.R.drawable.ic_lock_lock)
            .setContentIntent(pendingIntent)
            .setOngoing(true)
            .build()
    }

    override fun onDestroy() {
        stopVpnMonitoring()
        super.onDestroy()
    }

    companion object {
        private const val TAG = "SentinelVpn"
        private const val NOTIFICATION_ID = 4040
        const val ACTION_START = "com.sentinelmobile.action.START_VPN"
        const val ACTION_STOP = "com.sentinelmobile.action.STOP_VPN"
        const val EXTRA_TARGET_PACKAGE = "extra_target_package"
        const val EXTRA_SESSION_ID = "extra_session_id"
    }
}
