package com.sentinelmobile.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sentinelmobile.data.scanner.DeviceAppSummary
import com.sentinelmobile.data.scanner.LocalPackageScanner
import com.sentinelmobile.ui.theme.SentinelTeal
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ScannerScreen(
    onScanStarted: (String) -> Unit
) {
    val context = LocalContext.current
    var monitoringMode by remember { mutableStateOf("Instant Security Scan") }
    var searchQuery by remember { mutableStateOf("") }
    var installedApps by remember { mutableStateOf<List<DeviceAppSummary>>(emptyList()) }
    var isLoading by remember { mutableStateOf(true) }

    LaunchedEffect(Unit) {
        installedApps = withContext(Dispatchers.IO) {
            LocalPackageScanner.listInstalledApps(context)
        }
        isLoading = false
    }

    val filteredApps = remember(installedApps, searchQuery) {
        if (searchQuery.isBlank()) installedApps
        else installedApps.filter {
            it.appName.contains(searchQuery, ignoreCase = true) ||
                it.packageName.contains(searchQuery, ignoreCase = true)
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text("APPLICATION SCANNER", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = SentinelTeal, letterSpacing = 1.sp)
            Text("On-Device Package Inspector", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                "Audits real installed Android packages via PackageManager: SHA-256 checksum, X.509 signing certificates, manifest flags, and permission risk.",
                fontSize = 12.sp,
                color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f)
            )
        }

        item {
            OutlinedTextField(
                value = searchQuery,
                onValueChange = { searchQuery = it },
                label = { Text("Filter installed apps (${installedApps.size})") },
                leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
                singleLine = true,
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            )
        }

        item {
            Text("Scan Mode Configuration", fontWeight = FontWeight.Bold, fontSize = 14.sp)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                FilterChip(
                    selected = monitoringMode == "Instant Security Scan",
                    onClick = { monitoringMode = "Instant Security Scan" },
                    label = { Text("Instant Scan") }
                )
                FilterChip(
                    selected = monitoringMode == "24-Hour Session",
                    onClick = { monitoringMode = "24-Hour Session" },
                    label = { Text("24h Monitor") }
                )
                FilterChip(
                    selected = monitoringMode == "72-Hour Session",
                    onClick = { monitoringMode = "72-Hour Session" },
                    label = { Text("72h Monitor") }
                )
            }
        }

        item {
            Text("Installed Device Applications (${filteredApps.size})", fontWeight = FontWeight.Bold, fontSize = 14.sp)
        }

        if (isLoading) {
            item {
                Box(modifier = Modifier.fillMaxWidth().padding(32.dp), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(color = SentinelTeal)
                }
            }
        } else {
            items(filteredApps, key = { it.packageName }) { app ->
                Card(
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp).fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f).padding(end = 8.dp)) {
                            Text(app.appName, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                            Text(app.packageName, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.55f))
                            Text(
                                "v${app.versionName} • ${app.requestedPermissionsCount} perms • SDK ${app.targetSdk}" +
                                    if (app.isDebuggable) " • DEBUGGABLE" else "",
                                fontSize = 10.sp,
                                color = SentinelTeal
                            )
                        }
                        Button(
                            onClick = { onScanStarted(app.packageName) },
                            shape = RoundedCornerShape(8.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = SentinelTeal)
                        ) {
                            Text("Audit", fontSize = 12.sp)
                        }
                    }
                }
            }
        }
    }
}
