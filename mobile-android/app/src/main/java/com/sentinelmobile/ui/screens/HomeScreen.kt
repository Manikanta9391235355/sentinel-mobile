package com.sentinelmobile.ui.screens

import android.os.Build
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
import com.sentinelmobile.data.scanner.LocalPackageScanner
import com.sentinelmobile.ui.theme.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

@Composable
fun HomeScreen(
    onNavigateToScanner: () -> Unit,
    onNavigateToReport: (String) -> Unit,
    onNavigateToAlerts: () -> Unit
) {
    val context = LocalContext.current
    var installedCount by remember { mutableStateOf(0) }
    val history = remember { mutableStateListOf(*LocalPackageScanner.getHistory().toTypedArray()) }

    LaunchedEffect(Unit) {
        installedCount = withContext(Dispatchers.IO) {
            LocalPackageScanner.listInstalledApps(context).size
        }
        if (history.isEmpty()) {
            val selfAudit = withContext(Dispatchers.IO) {
                LocalPackageScanner.auditInstalledApp(context, context.packageName)
            }
            history.add(selfAudit)
        }
    }

    val highAlerts = history.count { it.riskLevel == "High" || it.riskLevel == "Critical" }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "FLEET STATUS",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = SentinelTeal,
                        letterSpacing = 1.sp
                    )
                    Text(
                        text = "Device Security Console",
                        style = MaterialTheme.typography.headlineMedium,
                        fontWeight = FontWeight.Bold
                    )
                }
                IconButton(onClick = onNavigateToAlerts) {
                    BadgedBox(badge = { Badge { Text("$highAlerts") } }) {
                        Icon(Icons.Default.Notifications, contentDescription = "Alerts")
                    }
                }
            }
        }

        // Overall Device Security Status Card
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text("Posture Assessment", fontWeight = FontWeight.SemiBold, fontSize = 16.sp)
                        Surface(
                            shape = RoundedCornerShape(20.dp),
                            color = (if (highAlerts > 0) RiskHigh else RiskLow).copy(alpha = 0.15f)
                        ) {
                            Text(
                                if (highAlerts > 0) "ELEVATED" else "SECURE",
                                color = if (highAlerts > 0) RiskHigh else RiskLow,
                                fontWeight = FontWeight.Bold,
                                fontSize = 11.sp,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                            )
                        }
                    }
                    Spacer(modifier = Modifier.height(10.dp))
                    Text(
                        "${Build.MANUFACTURER} ${Build.MODEL} • Android ${Build.VERSION.RELEASE} (API ${Build.VERSION.SDK_INT})",
                        fontSize = 12.sp,
                        color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f)
                    )
                    Spacer(modifier = Modifier.height(14.dp))
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        MetricItem("Device Apps", "$installedCount")
                        MetricItem("Apps Audited", "${history.size}")
                        MetricItem("High-Risk Alerts", "$highAlerts")
                    }
                }
            }
        }

        // Action Buttons Row
        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Button(
                    onClick = onNavigateToScanner,
                    modifier = Modifier.weight(1f).height(48.dp),
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = SentinelTeal)
                ) {
                    Icon(Icons.Default.QrCodeScanner, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Scan Device Apps", fontWeight = FontWeight.SemiBold)
                }
            }
        }

        // Recent Audit Reports Section
        item {
            Text("Recent Security Reports", fontWeight = FontWeight.Bold, fontSize = 16.sp)
        }

        items(history) { report ->
            ReportSummaryCard(
                appName = report.appName,
                packageName = report.packageName,
                riskScore = report.overallScore.toFloat(),
                riskLevel = report.riskLevel,
                verdict = report.verdict,
                date = "${report.findings.size} finding(s) • ${report.permissions.size} permissions",
                onClick = { onNavigateToReport(report.reportId) }
            )
        }
    }
}

@Composable
fun MetricItem(label: String, value: String) {
    Column {
        Text(value, fontWeight = FontWeight.Bold, fontSize = 18.sp, color = MaterialTheme.colorScheme.onSurface)
        Text(label, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.5f))
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ReportSummaryCard(
    appName: String,
    packageName: String,
    riskScore: Float,
    riskLevel: String,
    verdict: String,
    date: String,
    onClick: () -> Unit
) {
    val badgeColor = when (riskLevel) {
        "Critical" -> RiskCritical
        "High" -> RiskHigh
        "Moderate" -> RiskModerate
        else -> RiskLow
    }

    Card(
        onClick = onClick,
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier.padding(16.dp).fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(appName, fontWeight = FontWeight.SemiBold, fontSize = 15.sp)
                Text(packageName, fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f))
                Spacer(modifier = Modifier.height(4.dp))
                Text(date, fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.45f))
            }
            Column(horizontalAlignment = Alignment.End) {
                Surface(
                    shape = RoundedCornerShape(8.dp),
                    color = badgeColor.copy(alpha = 0.15f)
                ) {
                    Text(
                        "$riskScore • $riskLevel",
                        color = badgeColor,
                        fontWeight = FontWeight.Bold,
                        fontSize = 11.sp,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                    )
                }
            }
        }
    }
}
