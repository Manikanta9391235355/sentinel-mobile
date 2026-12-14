package com.sentinelmobile.ui.screens

import android.content.Intent
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sentinelmobile.data.scanner.LocalPackageScanner
import com.sentinelmobile.data.security.KeystoreManager
import com.sentinelmobile.ui.theme.SentinelTeal

@Composable
fun SettingsScreen(
    onNavigateToHistory: () -> Unit,
    onLogout: () -> Unit
) {
    val context = LocalContext.current
    val keystore = remember { KeystoreManager(context) }
    var serverUrl by remember { mutableStateOf(keystore.getServerUrl()) }
    var vpnConsent by remember { mutableStateOf(keystore.isConsentGranted()) }
    var telemetryUpload by remember { mutableStateOf(true) }
    var savedBanner by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Text("GOVERNANCE & PRIVACY", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = SentinelTeal, letterSpacing = 1.sp)
            Text("Settings & Consent", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
        }

        item {
            Card(
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("User Profile & Role", fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                    Spacer(modifier = Modifier.height(6.dp))
                    Text("${keystore.getUserEmail() ?: "On-Device Analyst"} • Security Analyst", fontSize = 12.sp)
                    Text("Mode: Standalone On-Device + Remote API", fontSize = 11.sp, color = SentinelTeal)
                }
            }
        }

        item {
            Card(
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("Backend Server Connection", fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                    Spacer(modifier = Modifier.height(6.dp))
                    OutlinedTextField(
                        value = serverUrl,
                        onValueChange = {
                            serverUrl = it
                            savedBanner = false
                        },
                        label = { Text("FastAPI Base URL (e.g. http://192.168.1.97:8000/api/v1/)") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(10.dp)
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Button(
                        onClick = {
                            keystore.saveServerUrl(serverUrl)
                            savedBanner = true
                        },
                        shape = RoundedCornerShape(8.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = SentinelTeal)
                    ) {
                        Text(if (savedBanner) "Server URL Saved" else "Save Server URL", fontSize = 12.sp)
                    }
                }
            }
        }

        item {
            Card(
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("Consent Management", fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                    Spacer(modifier = Modifier.height(8.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("VpnService Telemetry Monitoring", fontSize = 12.sp)
                        Switch(
                            checked = vpnConsent,
                            onCheckedChange = {
                                vpnConsent = it
                                keystore.setConsentGranted(it)
                            }
                        )
                    }
                    Divider(modifier = Modifier.padding(vertical = 8.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text("Automated Threat Reporting Sync", fontSize = 12.sp)
                        Switch(checked = telemetryUpload, onCheckedChange = { telemetryUpload = it })
                    }
                }
            }
        }

        item {
            OutlinedButton(
                onClick = {
                    val exportJson = LocalPackageScanner.getHistory().joinToString(",\n", "[\n", "\n]") {
                        """{"app":"${it.appName}","package":"${it.packageName}","score":${it.overallScore},"verdict":"${it.verdict}","sha256":"${it.sha256}"}"""
                    }
                    val intent = Intent(Intent.ACTION_SEND).apply {
                        type = "application/json"
                        putExtra(Intent.EXTRA_SUBJECT, "Sentinel Mobile Audit Export")
                        putExtra(Intent.EXTRA_TEXT, exportJson)
                    }
                    context.startActivity(Intent.createChooser(intent, "Export Audit Data"))
                },
                shape = RoundedCornerShape(10.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("Export Personal Audit History (JSON)")
            }
        }

        item {
            Button(
                onClick = onNavigateToHistory,
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("View Full Scan Audit History")
            }
        }

        item {
            OutlinedButton(
                onClick = {
                    keystore.clearAuthToken()
                    onLogout()
                },
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("Sign Out")
            }
        }
    }
}
