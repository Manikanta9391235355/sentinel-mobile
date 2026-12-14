package com.sentinelmobile.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sentinelmobile.ui.theme.*

data class AlertItem(
    val title: String,
    val severity: String,
    val app: String,
    val time: String,
    val description: String,
    val action: String
)

@Composable
fun AlertsScreen() {
    val alerts = listOf(
        AlertItem(
            title = "CRITICAL: Overlay Drawing & Accessibility Service",
            severity = "CRITICAL",
            app = "com.flashlight.utility.adtools",
            time = "10 mins ago",
            description = "Application requested SYSTEM_ALERT_WINDOW combined with accessibility service binding.",
            action = "Isolate application or revoke overlay permissions in Android Settings."
        ),
        AlertItem(
            title = "HIGH: Hardcoded IP Endpoint Detected",
            severity = "HIGH",
            app = "com.quicktools.flashlight",
            time = "2 hours ago",
            description = "Discovered bare IPv4 destination 185.220.101.5:4444 in decompiled DEX classes.",
            action = "Block outbound network traffic to destination port 4444."
        ),
        AlertItem(
            title = "INFO: Scheduled Background Sync Completed",
            severity = "INFO",
            app = "com.sentinelmobile",
            time = "3 hours ago",
            description = "Local telemetry synchronized with Sentinel Cloud. Threat databases current.",
            action = "No action required."
        )
    )

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Text("THREAT INTELLIGENCE", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = SentinelTeal, letterSpacing = 1.sp)
            Text("Security Alerts & Incidents", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
        }

        alerts.forEach { alert ->
            item {
                val color = when (alert.severity) {
                    "CRITICAL" -> RiskCritical
                    "HIGH" -> RiskHigh
                    "MEDIUM" -> RiskModerate
                    else -> RiskLow
                }

                Card(
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(alert.app, fontSize = 11.sp, color = SentinelTeal, fontWeight = FontWeight.Medium)
                            Text(alert.time, fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.5f))
                        }
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(alert.title, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(alert.description, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.8f))
                        Spacer(modifier = Modifier.height(10.dp))
                        Surface(
                            shape = RoundedCornerShape(6.dp),
                            color = color.copy(alpha = 0.12f),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(
                                "Recommended Action: ${alert.action}",
                                color = color,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Medium,
                                modifier = Modifier.padding(8.dp)
                            )
                        }
                    }
                }
            }
        }
    }
}
