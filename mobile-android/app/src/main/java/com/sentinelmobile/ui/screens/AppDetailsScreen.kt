package com.sentinelmobile.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sentinelmobile.data.scanner.LocalPackageScanner
import com.sentinelmobile.ui.theme.RiskHigh
import com.sentinelmobile.ui.theme.SentinelTeal

@Composable
fun AppDetailsScreen(
    assetId: String
) {
    val context = LocalContext.current
    val report = remember(assetId) {
        LocalPackageScanner.getReport(assetId)
            ?: LocalPackageScanner.auditInstalledApp(context, context.packageName)
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Text("APPLICATION METADATA", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = SentinelTeal, letterSpacing = 1.sp)
            Text("Security Profile & Evidence", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
        }

        item {
            Card(
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("Identity & Checksums", fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                    Spacer(modifier = Modifier.height(8.dp))
                    DetailRow("Application Name", report.appName)
                    DetailRow("Package ID", report.packageName)
                    DetailRow("Version", report.versionName)
                    DetailRow("Target SDK", "API ${report.targetSdk}")
                    DetailRow("Min SDK", "API ${report.minSdk}")
                    DetailRow("SHA-256", "${report.sha256.take(24)}...")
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
                    Text("Signing Certificate Inspection", fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                    Spacer(modifier = Modifier.height(8.dp))
                    DetailRow("Subject", report.certSubject.take(40))
                    DetailRow("Issuer", report.certIssuer.take(40))
                    DetailRow("Debug Keystore", if (report.isDebugCert) "YES (Development)" else "No (Release Signed)")
                    DetailRow("Debuggable Flag", if (report.isDebuggable) "ENABLED" else "Disabled")
                }
            }
        }

        item {
            Text("Requested Permissions (${report.permissions.size} Audited)", fontWeight = FontWeight.Bold, fontSize = 14.sp)
        }

        items(report.permissions) { perm ->
            val isDangerous = perm in LocalPackageScanner.DANGEROUS_PERMISSIONS
            Surface(
                shape = RoundedCornerShape(8.dp),
                color = if (isDangerous) RiskHigh.copy(alpha = 0.14f) else MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f),
                modifier = Modifier.fillMaxWidth().padding(vertical = 2.dp)
            ) {
                Text(
                    if (isDangerous) "$perm (Sensitive)" else perm,
                    fontSize = 12.sp,
                    modifier = Modifier.padding(10.dp)
                )
            }
        }
    }
}

@Composable
fun DetailRow(label: String, value: String) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(vertical = 3.dp),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(label, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f))
        Text(value, fontSize = 11.sp, fontWeight = FontWeight.Medium)
    }
}
