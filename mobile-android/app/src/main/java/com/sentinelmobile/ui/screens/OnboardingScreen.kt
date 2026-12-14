package com.sentinelmobile.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sentinelmobile.data.security.KeystoreManager
import com.sentinelmobile.ui.theme.SentinelTeal

@Composable
fun OnboardingScreen(onFinish: () -> Unit) {
    val context = LocalContext.current
    val keystore = remember { KeystoreManager(context) }
    var email by remember { mutableStateOf(keystore.getUserEmail() ?: "analyst@sentinel.org") }
    var password by remember { mutableStateOf("SentinelSecure2026!") }
    var consentGranted by remember { mutableStateOf(keystore.isConsentGranted()) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp)
            .verticalScroll(rememberScrollState()),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        Text(
            text = "SENTINEL MOBILE",
            fontSize = 14.sp,
            fontWeight = FontWeight.Bold,
            color = SentinelTeal,
            letterSpacing = 2.sp
        )
        Spacer(modifier = Modifier.height(8.dp))
        Text(
            text = "AI-Assisted Threat Platform",
            style = MaterialTheme.typography.headlineLarge,
            fontWeight = FontWeight.Bold
        )
        Spacer(modifier = Modifier.height(12.dp))
        Text(
            text = "Do not simply trust safety badges. Sentinel Mobile explains observed behaviors, requested privileges, and verifiable security evidence.",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurface.copy(alpha = 0.7f)
        )

        Spacer(modifier = Modifier.height(24.dp))

        Card(
            shape = RoundedCornerShape(16.dp),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f)),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text("Core Capabilities & Transparency", fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                Spacer(modifier = Modifier.height(6.dp))
                Text("• On-Device PackageManager Permission & Certificate Audits", fontSize = 12.sp)
                Text("• Deterministic Threat & Risk Scoring Engine", fontSize = 12.sp)
                Text("• Optional User-Approved VpnService Telemetry", fontSize = 12.sp)
                Text("• Zero Traffic Decryption or Payload Interception", fontSize = 12.sp)
            }
        }

        Spacer(modifier = Modifier.height(20.dp))

        OutlinedTextField(
            value = email,
            onValueChange = { email = it },
            label = { Text("Corporate or Personal Email") },
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(12.dp)
        )
        Spacer(modifier = Modifier.height(12.dp))
        OutlinedTextField(
            value = password,
            onValueChange = { password = it },
            label = { Text("Password") },
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(12.dp)
        )

        Spacer(modifier = Modifier.height(16.dp))

        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.fillMaxWidth()
        ) {
            Checkbox(
                checked = consentGranted,
                onCheckedChange = { consentGranted = it }
            )
            Text(
                text = "I consent to local security audits and telemetry verification under Sentinel Mobile Privacy Charter.",
                fontSize = 11.sp,
                modifier = Modifier.padding(start = 6.dp)
            )
        }

        Spacer(modifier = Modifier.height(24.dp))

        Button(
            onClick = {
                keystore.saveUserEmail(email.trim())
                keystore.setConsentGranted(true)
                onFinish()
            },
            enabled = consentGranted,
            modifier = Modifier.fillMaxWidth().height(50.dp),
            shape = RoundedCornerShape(12.dp),
            colors = ButtonDefaults.buttonColors(containerColor = SentinelTeal)
        ) {
            Text("Enter Security Console", fontWeight = FontWeight.Bold)
        }
    }
}
