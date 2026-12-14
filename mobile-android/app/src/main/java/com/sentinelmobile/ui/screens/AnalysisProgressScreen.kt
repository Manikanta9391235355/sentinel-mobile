package com.sentinelmobile.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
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
import com.sentinelmobile.ui.theme.RiskLow
import com.sentinelmobile.ui.theme.SentinelTeal
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext

@Composable
fun AnalysisProgressScreen(
    scanId: String,
    onReportReady: (String) -> Unit
) {
    val context = LocalContext.current
    var progressPct by remember { mutableStateOf(10) }
    var currentStepIndex by remember { mutableStateOf(1) }

    val stages = listOf(
        "Package integrity & path validation",
        "Cryptographic SHA-256 APK hash calculation",
        "Manifest flags & signing certificate inspection",
        "Permission auditing & dangerous tier classification",
        "Network & internet capability inspection",
        "On-device runtime posture correlation",
        "Deterministic threat rule correlation",
        "5-Dimension risk calculation",
        "Evidence-backed report synthesis"
    )

    LaunchedEffect(scanId) {
        val auditReport = withContext(Dispatchers.IO) {
            LocalPackageScanner.auditInstalledApp(context, scanId)
        }
        for (i in 1..9) {
            currentStepIndex = i
            progressPct = (i * 100) / 9
            delay(220)
        }
        delay(200)
        onReportReady(auditReport.reportId)
    }

    Column(
        modifier = Modifier.fillMaxSize().padding(20.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text("ACTIVE AUDIT IN PROGRESS", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = SentinelTeal, letterSpacing = 1.sp)
        Text("Inspecting $scanId", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)

        LinearProgressIndicator(
            progress = progressPct / 100f,
            modifier = Modifier.fillMaxWidth().height(8.dp),
            color = SentinelTeal,
            trackColor = MaterialTheme.colorScheme.surfaceVariant
        )

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text("Progress: $progressPct%", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
            Text("Stage $currentStepIndex of 9", fontSize = 12.sp, color = SentinelTeal)
        }

        LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            itemsIndexed(stages) { index, stageTitle ->
                val stepNum = index + 1
                val isDone = stepNum < currentStepIndex
                val isCurrent = stepNum == currentStepIndex

                Card(
                    shape = RoundedCornerShape(12.dp),
                    colors = CardDefaults.cardColors(
                        containerColor = if (isCurrent) MaterialTheme.colorScheme.surfaceVariant else MaterialTheme.colorScheme.surface
                    ),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(14.dp).fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        if (isDone) {
                            Icon(Icons.Default.CheckCircle, contentDescription = null, tint = RiskLow, modifier = Modifier.size(20.dp))
                        } else if (isCurrent) {
                            CircularProgressIndicator(modifier = Modifier.size(20.dp), strokeWidth = 2.5.dp, color = SentinelTeal)
                        } else {
                            Icon(Icons.Default.RadioButtonUnchecked, contentDescription = null, tint = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.3f), modifier = Modifier.size(20.dp))
                        }
                        Spacer(modifier = Modifier.width(12.dp))
                        Text(
                            "Stage $stepNum: $stageTitle",
                            fontWeight = if (isCurrent) FontWeight.Bold else FontWeight.Medium,
                            fontSize = 13.sp,
                            color = if (isDone || isCurrent) MaterialTheme.colorScheme.onSurface else MaterialTheme.colorScheme.onSurface.copy(alpha = 0.5f)
                        )
                    }
                }
            }
        }
    }
}
