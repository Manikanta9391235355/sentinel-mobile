package com.sentinelmobile.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sentinelmobile.data.scanner.LocalPackageScanner
import com.sentinelmobile.ui.theme.SentinelTeal

@Composable
fun HistoryScreen(
    onOpenReport: (String) -> Unit
) {
    val history = remember { LocalPackageScanner.getHistory() }

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Text("AUDIT LOG", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = SentinelTeal, letterSpacing = 1.sp)
            Text("Security Scan History", style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.Bold)
            Spacer(modifier = Modifier.height(4.dp))
            Text("Completed on-device PackageManager audits and generated reports.", fontSize = 12.sp)
        }

        if (history.isEmpty()) {
            item {
                Text(
                    "No applications audited yet in this session. Open Scanner to audit an installed application.",
                    fontSize = 13.sp,
                    color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f)
                )
            }
        } else {
            items(history) { report ->
                ReportSummaryCard(
                    appName = report.appName,
                    packageName = report.packageName,
                    riskScore = report.overallScore.toFloat(),
                    riskLevel = report.riskLevel,
                    verdict = report.verdict,
                    date = "${report.findings.size} finding(s) • v${report.versionName}",
                    onClick = { onOpenReport(report.reportId) }
                )
            }
        }
    }
}
