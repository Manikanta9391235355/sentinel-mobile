package com.sentinelmobile.ui.screens

import android.app.Activity
import android.content.Intent
import android.net.VpnService
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sentinelmobile.service.SentinelVpnService
import com.sentinelmobile.ui.theme.RiskLow
import com.sentinelmobile.ui.theme.SentinelTeal

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MonitoringScreen() {
    val context = LocalContext.current
    var isMonitoringActive by remember { mutableStateOf(false) }
    var selectedDuration by remember { mutableStateOf(24) }
    var targetPackage by remember { mutableStateOf("") }
    var statusMessage by remember { mutableStateOf("Ready to start authorized VpnService metadata session.") }

    fun launchVpnService() {
        val intent = Intent(context, SentinelVpnService::class.java).apply {
            action = SentinelVpnService.ACTION_START
            if (targetPackage.isNotBlank()) {
                putExtra(SentinelVpnService.EXTRA_TARGET_PACKAGE, targetPackage.trim())
            }
            putExtra(SentinelVpnService.EXTRA_SESSION_ID, "local-${System.currentTimeMillis()}")
        }
        context.startForegroundService(intent)
        isMonitoringActive = true
        statusMessage = "Active ${selectedDuration}h VpnService metadata tunnel running."
    }

    val vpnPermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartActivityForResult()
    ) { result ->
        if (result.resultCode == Activity.RESULT_OK) {
            launchVpnService()
        } else {
            statusMessage = "VPN authorization declined by device owner."
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Text("BEHAVIOUR MONITORING", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = SentinelTeal, letterSpacing = 1.sp)
            Text("Continuous Telemetry Session", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                "Consent-based network metadata inspection powered by Android VpnService. Evaluates connection destinations, ports, and protocols without decrypting HTTPS payloads.",
                fontSize = 12.sp,
                color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f)
            )
        }

        // Active Session Status Card
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(18.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("VpnService Status", fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = if (isMonitoringActive) RiskLow.copy(alpha = 0.15f) else MaterialTheme.colorScheme.surfaceVariant
                        ) {
                            Text(
                                if (isMonitoringActive) "ACTIVE (${selectedDuration}h)" else "STOPPED",
                                color = if (isMonitoringActive) RiskLow else MaterialTheme.colorScheme.onSurface,
                                fontWeight = FontWeight.Bold,
                                fontSize = 11.sp,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                            )
                        }
                    }
                    Spacer(modifier = Modifier.height(10.dp))
                    Text(statusMessage, fontSize = 12.sp)
                }
            }
        }

        item {
            OutlinedTextField(
                value = targetPackage,
                onValueChange = { targetPackage = it },
                label = { Text("Optional Target Package (blank = device-wide)") },
                singleLine = true,
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            )
        }

        // Duration selector
        item {
            Text("Session Duration (Hours)", fontWeight = FontWeight.Bold, fontSize = 13.sp)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf(24, 48, 72).forEach { hours ->
                    FilterChip(
                        selected = selectedDuration == hours,
                        onClick = { selectedDuration = hours },
                        label = { Text("${hours}h Session") }
                    )
                }
            }
        }

        // Control Button
        item {
            Button(
                onClick = {
                    if (isMonitoringActive) {
                        val stopIntent = Intent(context, SentinelVpnService::class.java).apply {
                            action = SentinelVpnService.ACTION_STOP
                        }
                        context.startService(stopIntent)
                        isMonitoringActive = false
                        statusMessage = "Monitoring session stopped by user."
                    } else {
                        val prepareIntent = VpnService.prepare(context)
                        if (prepareIntent != null) {
                            vpnPermissionLauncher.launch(prepareIntent)
                        } else {
                            launchVpnService()
                        }
                    }
                },
                modifier = Modifier.fillMaxWidth().height(48.dp),
                shape = RoundedCornerShape(12.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = if (isMonitoringActive) MaterialTheme.colorScheme.error else SentinelTeal
                )
            ) {
                Text(if (isMonitoringActive) "Stop Monitoring" else "Authorize & Start Monitoring", fontWeight = FontWeight.Bold)
            }
        }
    }
}
