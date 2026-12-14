package com.sentinelmobile

import com.sentinelmobile.data.scanner.LocalPackageScanner
import org.junit.Assert.*
import org.junit.Test

class LocalRiskEngineTest {

    @Test
    fun `clean production app scores low and verdict CLEAN`() {
        val report = LocalPackageScanner.evaluateRiskPure(
            reportId = "rep-clean",
            appName = "FinSecure Mobile",
            packageName = "org.finsecure.app",
            versionName = "3.1.0",
            sha256 = "abc123",
            targetSdk = 34,
            minSdk = 26,
            certSubject = "CN=FinSecure Corp, O=FinSecure",
            certIssuer = "CN=DigiCert Global Root",
            isDebugCert = false,
            isDebuggable = false,
            allowBackup = false,
            permissions = listOf("android.permission.INTERNET", "android.permission.USE_BIOMETRIC")
        )

        assertEquals("Low", report.riskLevel)
        assertEquals("CLEAN", report.verdict)
        assertTrue("Expected low score < 20", report.overallScore < 20.0)
        assertTrue(report.findings.isEmpty())
    }

    @Test
    fun `overlay accessibility sms debuggable app detects confirmed findings`() {
        val report = LocalPackageScanner.evaluateRiskPure(
            reportId = "rep-risky",
            appName = "BankBot Test",
            packageName = "com.evilcorp.bankbot",
            versionName = "1.0.0",
            sha256 = "def456",
            targetSdk = 34,
            minSdk = 26,
            certSubject = "CN=Android Debug, O=Android, C=US",
            certIssuer = "CN=Android Debug, O=Android, C=US",
            isDebugCert = true,
            isDebuggable = true,
            allowBackup = true,
            permissions = listOf(
                "android.permission.INTERNET",
                "android.permission.RECEIVE_SMS",
                "android.permission.READ_CONTACTS",
                "android.permission.SYSTEM_ALERT_WINDOW",
                "android.permission.BIND_ACCESSIBILITY_SERVICE"
            )
        )

        assertTrue("Expected score >= 55", report.overallScore >= 55.0)
        assertEquals("SUSPICIOUS", report.verdict)
        val ruleIds = report.findings.map { it.ruleId }.toSet()
        assertTrue(ruleIds.contains("RULE-PERM-003"))
        assertTrue(ruleIds.contains("RULE-PERM-001"))
        assertTrue(ruleIds.contains("RULE-CONF-001"))
        assertTrue(ruleIds.contains("RULE-CERT-001"))
    }
}
