package com.sentinelmobile.ui.screens

import android.content.Intent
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sentinelmobile.data.scanner.LocalAuditReport
import com.sentinelmobile.data.scanner.LocalPackageScanner
import com.sentinelmobile.ui.theme.*

@Composable
fun ReportScreen(
    reportId: String,
    onBack: () -> Unit,
    onViewDetails: (String) -> Unit = {}
) {
    val context = LocalContext.current
    val report: LocalAuditReport = remember(reportId) {
        LocalPackageScanner.getReport(reportId)
            ?: LocalPackageScanner.auditInstalledApp(context, context.packageName)
    }

    val tierColor = when (report.riskLevel) {
        "Critical" -> RiskCritical
        "High" -> RiskHigh
        "Moderate" -> RiskModerate
        else -> RiskLow
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = onBack) {
                    Icon(Icons.Default.ArrowBack, contentDescription = "Back")
                }
                Spacer(modifier = Modifier.width(4.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text("AUDIT REPORT", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = SentinelTeal, letterSpacing = 1.sp)
                    Text(report.appName, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
                    Text("${report.packageName} • v${report.versionName}", fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f))
                }
            }
        }

        // Overall Risk Gauge Card
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text("Overall Risk Score", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f))
                            Text("${report.overallScore}", fontSize = 34.sp, fontWeight = FontWeight.Bold, color = tierColor)
                            Text("Out of 100 • ${report.riskLevel} Risk Tier", fontSize = 11.sp, color = tierColor)
                        }
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = tierColor.copy(alpha = 0.15f)
                        ) {
                            Text(
                                "VERDICT: ${report.verdict}",
                                color = tierColor,
                                fontWeight = FontWeight.Bold,
                                fontSize = 12.sp,
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                            )
                        }
                    }
                    Divider(modifier = Modifier.padding(vertical = 14.dp))
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        DimensionBadge("Static", "${report.staticScore.toInt()}/100")
                        DimensionBadge("Runtime", "${report.runtimeScore.toInt()}/100")
                        DimensionBadge("Network", "${report.networkScore.toInt()}/100")
                        DimensionBadge("Data", "${report.dataScore.toInt()}/100")
                        DimensionBadge("Reputation", "${report.reputationScore.toInt()}/100")
                    }
                }
            }
        }

        // Executive Summary Card
        item {
            Card(
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("Executive Summary", fontWeight = FontWeight.Bold, fontSize = 15.sp)
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        report.executiveSummary,
                        fontSize = 13.sp,
                        lineHeight = 18.sp,
                        color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.85f)
                    )
                    Spacer(modifier = Modifier.height(10.dp))
                    OutlinedButton(
                        onClick = { onViewDetails(report.reportId) },
                        shape = RoundedCornerShape(8.dp)
                    ) {
                        Text("Inspect Full Permissions & Certificate", fontSize = 12.sp)
                    }
                }
            }
        }

        // Confirmed Findings
        item {
            Text("Confirmed Security Observations (${report.findings.size})", fontWeight = FontWeight.Bold, fontSize = 15.sp)
        }

        if (report.findings.isEmpty()) {
            item {
                FindingCard(
                    title = "No Suspicious Permissions or Debug Flags Observed",
                    severity = "INFO",
                    confidence = "Confirmed",
                    description = "Certificate provenance (${report.certSubject}) and declared permissions (${report.permissions.size}) show no elevated risk combinations.",
                    color = RiskLow
                )
            }
        } else {
            items(report.findings) { f ->
                val fColor = when (f.severity.lowercase()) {
                    "critical" -> RiskCritical
                    "high" -> RiskHigh
                    "medium" -> RiskModerate
                    else -> SentinelTeal
                }
                FindingCard(
                    title = "${f.ruleId}: ${f.title}",
                    severity = f.severity.uppercase(),
                    confidence = f.confidence,
                    description = f.description,
                    color = fColor
                )
            }
        }

        // Recommendations
        item {
            Card(
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.4f)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text("Recommendations Roadmap", fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    Spacer(modifier = Modifier.height(6.dp))
                    report.recommendations.forEachIndexed { idx, rec ->
                        Text("${idx + 1}. $rec", fontSize = 12.sp)
                        Spacer(modifier = Modifier.height(4.dp))
                    }
                }
            }
        }

        // Share / Export Report Button
        item {
            Button(
                onClick = {
                    val shareBody = buildString {
                        appendLine("SENTINEL MOBILE SECURITY REPORT")
                        appendLine("Application: ${report.appName} (${report.packageName} v${report.versionName})")
                        appendLine("SHA-256: ${report.sha256}")
                        appendLine("Risk Score: ${report.overallScore}/100 (${report.riskLevel}) • Verdict: ${report.verdict}")
                        appendLine("Findings: ${report.findings.size}")
                        report.findings.forEach { appendLine("- [${it.severity.uppercase()}] ${it.ruleId}: ${it.title}") }
                    }
                    val shareIntent = Intent(Intent.ACTION_SEND).apply {
                        type = "text/plain"
                        putExtra(Intent.EXTRA_SUBJECT, "Sentinel Mobile Audit: ${report.appName}")
                        putExtra(Intent.EXTRA_TEXT, shareBody)
                    }
                    context.startActivity(Intent.createChooser(shareIntent, "Share Security Report"))
                },
                modifier = Modifier.fillMaxWidth().height(48.dp),
                shape = RoundedCornerShape(12.dp),
                colors = ButtonDefaults.buttonColors(containerColor = SentinelTeal)
            ) {
                Icon(Icons.Default.Share, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(modifier = Modifier.width(8.dp))
                Text("Share Security Report", fontWeight = FontWeight.SemiBold)
            }
        }
    }
}

@Composable
fun DimensionBadge(dim: String, score: String) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(score, fontWeight = FontWeight.Bold, fontSize = 12.sp)
        Text(dim, fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.5f))
    }
}

@Composable
fun FindingCard(title: String, severity: String, confidence: String, description: String, color: Color) {
    Card(
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(title, fontWeight = FontWeight.SemiBold, fontSize = 13.sp, modifier = Modifier.weight(1f).padding(end = 6.dp))
                Surface(
                    shape = RoundedCornerShape(6.dp),
                    color = color.copy(alpha = 0.15f)
                ) {
                    Text(
                        "$severity • $confidence",
                        color = color,
                        fontWeight = FontWeight.Bold,
                        fontSize = 10.sp,
                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                    )
                }
            }
            Spacer(modifier = Modifier.height(4.dp))
            Text(description, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f))
        }
    }
}
