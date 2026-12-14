package com.sentinelmobile.service

import android.content.Context
import android.util.Log
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import com.sentinelmobile.data.api.ApiClient

class MonitoringSyncWorker(
    appContext: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(appContext, workerParams) {

    override suspend fun doWork(): Result {
        Log.i(TAG, "Executing periodic deferrable telemetry sync...")
        val api = ApiClient.create(applicationContext)

        return try {
            // Check active monitoring sessions and poll for high-risk alerts
            val alertsRes = api.getAlerts()
            if (alertsRes.isSuccessful) {
                val alerts = alertsRes.body() ?: emptyList()
                val unreadCritical = alerts.filter { !it.is_read && it.severity in listOf("critical", "high") }
                if (unreadCritical.isNotEmpty()) {
                    Log.w(TAG, "Discovered ${unreadCritical.size} critical unread alerts during background sync.")
                }
            }
            Result.success()
        } catch (e: Exception) {
            Log.w(TAG, "Periodic sync failed: ${e.message}")
            Result.retry()
        }
    }

    companion object {
        private const val TAG = "MonitoringSyncWorker"
        const val WORK_NAME = "sentinel_periodic_sync"
    }
}
