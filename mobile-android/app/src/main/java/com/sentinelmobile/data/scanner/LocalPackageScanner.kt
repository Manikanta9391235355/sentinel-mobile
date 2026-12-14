package com.sentinelmobile.data.scanner

import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageInfo
import android.content.pm.PackageManager
import android.os.Build
import java.io.ByteArrayInputStream
import java.io.File
import java.io.FileInputStream
import java.security.MessageDigest
import java.security.cert.CertificateFactory
import java.security.cert.X509Certificate
import java.util.concurrent.ConcurrentHashMap

data class DeviceAppSummary(
    val appName: String,
    val packageName: String,
    val versionName: String,
    val versionCode: Long,
    val isSystemApp: Boolean,
    val isDebuggable: Boolean,
    val targetSdk: Int,
    val requestedPermissionsCount: Int
)

data class AuditFindingItem(
    val ruleId: String,
    val title: String,
    val category: String,
    val severity: String,
    val confidence: String,
    val description: String,
    val remediation: String
)

data class LocalAuditReport(
    val reportId: String,
    val appName: String,
    val packageName: String,
    val versionName: String,
    val sha256: String,
    val targetSdk: Int,
    val minSdk: Int,
    val certSubject: String,
    val certIssuer: String,
    val isDebugCert: Boolean,
    val isDebuggable: Boolean,
    val allowBackup: Boolean,
    val permissions: List<String>,
    val dangerousPermissions: List<String>,
    val overallScore: Double,
    val riskLevel: String,
    val verdict: String,
    val staticScore: Double,
    val runtimeScore: Double,
    val networkScore: Double,
    val dataScore: Double,
    val reputationScore: Double,
    val executiveSummary: String,
    val findings: List<AuditFindingItem>,
    val recommendations: List<String>,
    val scannedAtMillis: Long = System.currentTimeMillis()
)

object LocalPackageScanner {

    private val reportCache = ConcurrentHashMap<String, LocalAuditReport>()
    private val auditHistory = mutableListOf<LocalAuditReport>()

    val DANGEROUS_PERMISSIONS = setOf(
        "android.permission.READ_SMS",
        "android.permission.RECEIVE_SMS",
        "android.permission.SEND_SMS",
        "android.permission.READ_CONTACTS",
        "android.permission.WRITE_CONTACTS",
        "android.permission.ACCESS_FINE_LOCATION",
        "android.permission.ACCESS_BACKGROUND_LOCATION",
        "android.permission.RECORD_AUDIO",
        "android.permission.CAMERA",
        "android.permission.READ_CALL_LOG",
        "android.permission.SYSTEM_ALERT_WINDOW",
        "android.permission.BIND_ACCESSIBILITY_SERVICE",
        "android.permission.REQUEST_INSTALL_PACKAGES"
    )

    fun listInstalledApps(context: Context): List<DeviceAppSummary> {
        val pm = context.packageManager
        val intent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
        val resolveInfos = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            pm.queryIntentActivities(intent, PackageManager.ResolveInfoFlags.of(0))
        } else {
            @Suppress("DEPRECATION")
            pm.queryIntentActivities(intent, 0)
        }

        val seen = HashSet<String>()
        val results = mutableListOf<DeviceAppSummary>()

        for (ri in resolveInfos) {
            val pkg = ri.activityInfo?.packageName ?: continue
            if (!seen.add(pkg)) continue

            try {
                val pInfo = getPackageInfoCompat(pm, pkg, includeCerts = false)
                val appInfo = pInfo.applicationInfo
                val appName = appInfo?.loadLabel(pm)?.toString() ?: pkg
                val isSystem = ((appInfo?.flags ?: 0) and ApplicationInfo.FLAG_SYSTEM) != 0
                val isDebug = ((appInfo?.flags ?: 0) and ApplicationInfo.FLAG_DEBUGGABLE) != 0
                val vCode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                    pInfo.longVersionCode
                } else {
                    @Suppress("DEPRECATION")
                    pInfo.versionCode.toLong()
                }
                results.add(
                    DeviceAppSummary(
                        appName = appName,
                        packageName = pkg,
                        versionName = pInfo.versionName ?: "1.0",
                        versionCode = vCode,
                        isSystemApp = isSystem,
                        isDebuggable = isDebug,
                        targetSdk = appInfo?.targetSdkVersion ?: 0,
                        requestedPermissionsCount = pInfo.requestedPermissions?.size ?: 0
                    )
                )
            } catch (_: Exception) {
                // Skip packages not visible under scoped visibility
            }
        }

        return results.sortedWith(compareBy<DeviceAppSummary> { it.isSystemApp }.thenBy { it.appName.lowercase() })
    }

    fun auditInstalledApp(context: Context, packageName: String): LocalAuditReport {
        val pm = context.packageManager
        val pInfo = getPackageInfoCompat(pm, packageName, includeCerts = true)
        val appInfo = pInfo.applicationInfo
        val appName = appInfo?.loadLabel(pm)?.toString() ?: packageName
        val versionName = pInfo.versionName ?: "1.0"
        val isDebuggable = ((appInfo?.flags ?: 0) and ApplicationInfo.FLAG_DEBUGGABLE) != 0
        val allowBackup = ((appInfo?.flags ?: 0) and ApplicationInfo.FLAG_ALLOW_BACKUP) != 0
        val targetSdk = appInfo?.targetSdkVersion ?: 0
        val minSdk = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) appInfo?.minSdkVersion ?: 26 else 26

        val sourceApkPath = appInfo?.sourceDir
        val sha256 = if (!sourceApkPath.isNullOrEmpty()) computeSha256(File(sourceApkPath)) else "unavailable"

        val (certSubject, certIssuer, isDebugCert) = extractSigningCertInfo(pInfo)
        val permissions = pInfo.requestedPermissions?.toList() ?: emptyList()

        val report = evaluateRiskPure(
            reportId = "report-${packageName.hashCode()}-${System.currentTimeMillis()}",
            appName = appName,
            packageName = packageName,
            versionName = versionName,
            sha256 = sha256,
            targetSdk = targetSdk,
            minSdk = minSdk,
            certSubject = certSubject,
            certIssuer = certIssuer,
            isDebugCert = isDebugCert,
            isDebuggable = isDebuggable,
            allowBackup = allowBackup,
            permissions = permissions
        )

        reportCache[report.reportId] = report
        synchronized(auditHistory) {
            auditHistory.removeAll { it.packageName == packageName }
            auditHistory.add(0, report)
        }
        return report
    }

    fun getReport(reportId: String): LocalAuditReport? {
        return reportCache[reportId] ?: auditHistory.firstOrNull()
    }

    fun getHistory(): List<LocalAuditReport> {
        synchronized(auditHistory) {
            return auditHistory.toList()
        }
    }

    fun evaluateRiskPure(
        reportId: String,
        appName: String,
        packageName: String,
        versionName: String,
        sha256: String,
        targetSdk: Int,
        minSdk: Int,
        certSubject: String,
        certIssuer: String,
        isDebugCert: Boolean,
        isDebuggable: Boolean,
        allowBackup: Boolean,
        permissions: List<String>
    ): LocalAuditReport {
        val findings = mutableListOf<AuditFindingItem>()
        val dangerous = permissions.filter { it in DANGEROUS_PERMISSIONS }
        val hasSms = permissions.any { it.contains("RECEIVE_SMS") || it.contains("READ_SMS") }
        val hasContacts = permissions.any { it.contains("READ_CONTACTS") }
        val hasOverlay = permissions.any { it.contains("SYSTEM_ALERT_WINDOW") }
        val hasAccessibility = permissions.any { it.contains("BIND_ACCESSIBILITY_SERVICE") }
        val hasInstallPackages = permissions.any { it.contains("REQUEST_INSTALL_PACKAGES") }

        if (hasOverlay && hasAccessibility) {
            findings.add(
                AuditFindingItem(
                    ruleId = "RULE-PERM-003",
                    title = "Overlay & Accessibility Service Combination",
                    category = "permissions",
                    severity = "critical",
                    confidence = "CONFIRMED",
                    description = "Package declares SYSTEM_ALERT_WINDOW alongside Accessibility binding, enabling screen overlays and interaction capture.",
                    remediation = "Remove accessibility bindings and overlay permissions unless officially verified for assistive use."
                )
            )
        } else if (hasOverlay) {
            findings.add(
                AuditFindingItem(
                    ruleId = "RULE-PERM-002",
                    title = "Screen Overlay Permission Requested",
                    category = "permissions",
                    severity = "medium",
                    confidence = "CONFIRMED",
                    description = "Application requests SYSTEM_ALERT_WINDOW to draw above other application windows.",
                    remediation = "Verify overlay usage is strictly limited to user-initiated floating widgets."
                )
            )
        }

        if (hasSms && hasContacts) {
            findings.add(
                AuditFindingItem(
                    ruleId = "RULE-PERM-001",
                    title = "High-Risk SMS & Contacts Combination",
                    category = "permissions",
                    severity = "high",
                    confidence = "CONFIRMED",
                    description = "Declares SMS read/receive permissions together with READ_CONTACTS access.",
                    remediation = "Migrate OTP verification to the Android SMS Retriever API without raw SMS access."
                )
            )
        }

        if (hasInstallPackages) {
            findings.add(
                AuditFindingItem(
                    ruleId = "RULE-PERM-004",
                    title = "External APK Installation Capability",
                    category = "code_loading",
                    severity = "high",
                    confidence = "CONFIRMED",
                    description = "Package declares REQUEST_INSTALL_PACKAGES, enabling side-loading of secondary APKs.",
                    remediation = "Remove installer privileges unless this app is an enterprise app store."
                )
            )
        }

        if (isDebuggable) {
            findings.add(
                AuditFindingItem(
                    ruleId = "RULE-CONF-001",
                    title = "Application Distributed in Debuggable State",
                    category = "anti_analysis",
                    severity = "high",
                    confidence = "CONFIRMED",
                    description = "ApplicationInfo.FLAG_DEBUGGABLE is enabled, allowing runtime debugger attachment and inspection.",
                    remediation = "Set android:debuggable='false' in release builds."
                )
            )
        }

        if (allowBackup) {
            findings.add(
                AuditFindingItem(
                    ruleId = "RULE-CONF-002",
                    title = "ADB Application Backup Enabled",
                    category = "data_exposure",
                    severity = "medium",
                    confidence = "CONFIRMED",
                    description = "android:allowBackup is enabled, which may allow local data extraction via backup tools.",
                    remediation = "Set android:allowBackup='false' or restrict sensitive files in dataExtractionRules."
                )
            )
        }

        if (isDebugCert) {
            findings.add(
                AuditFindingItem(
                    ruleId = "RULE-CERT-001",
                    title = "Signed with Android Debug Keystore",
                    category = "reputation",
                    severity = "high",
                    confidence = "CONFIRMED",
                    description = "Signing certificate matches a development debug certificate ($certSubject).",
                    remediation = "Sign release distributions using a private hardware-backed or PKCS#12 release keystore."
                )
            )
        }

        val severityWeights = mapOf("critical" to 35.0, "high" to 20.0, "medium" to 10.0, "low" to 4.0)
        val staticScore = findings.filter { it.category in setOf("anti_analysis", "code_loading") }
            .sumOf { severityWeights[it.severity] ?: 10.0 }.coerceAtMost(100.0)
        val runtimeScore = if (findings.any { it.severity == "critical" }) 40.0 else 0.0
        val networkScore = if (permissions.any { it.contains("INTERNET") }) 5.0 else 0.0
        val dataScore = (findings.filter { it.category in setOf("permissions", "data_exposure") }
            .sumOf { severityWeights[it.severity] ?: 10.0 } + (dangerous.size * 5.0)).coerceAtMost(100.0)
        val reputationScore = if (isDebugCert) 45.0 else 0.0

        var overall = (staticScore * 0.20) + (runtimeScore * 0.25) + (networkScore * 0.20) + (dataScore * 0.25) + (reputationScore * 0.10)
        val critCount = findings.count { it.severity == "critical" }
        if (critCount >= 1) {
            overall = maxOf(overall, 55.0)
        }
        overall = kotlin.math.round(overall.coerceIn(0.0, 100.0) * 10.0) / 10.0

        val (riskLevel, verdict) = when {
            overall >= 80.0 -> "Critical" to "MALICIOUS"
            overall >= 60.0 -> "High" to "SUSPICIOUS"
            overall >= 40.0 -> "Moderate" to "SUSPICIOUS"
            overall >= 20.0 -> "Guarded" to "CLEAN"
            else -> "Low" to "CLEAN"
        }

        val summary = buildString {
            append("On-device PackageManager inspection audited $appName ($packageName v$versionName). ")
            append("Evaluated ${permissions.size} declared permissions (${dangerous.size} sensitive/dangerous), ")
            append("manifest flags (debuggable=$isDebuggable, allowBackup=$allowBackup), and signing certificate provenance. ")
            if (findings.isEmpty()) {
                append("No elevated permission combinations or insecure release flags were observed.")
            } else {
                append("Identified ${findings.size} verifiable finding(s) backed directly by manifest and certificate evidence.")
            }
        }

        val recommendations = if (findings.isEmpty()) {
            listOf(
                "Maintain minimal permission footprint and keep targetSdk current.",
                "Optional: Upload the binary or run a 24h VpnService session for network destination auditing."
            )
        } else {
            findings.map { it.remediation }.distinct()
        }

        return LocalAuditReport(
            reportId = reportId,
            appName = appName,
            packageName = packageName,
            versionName = versionName,
            sha256 = sha256,
            targetSdk = targetSdk,
            minSdk = minSdk,
            certSubject = certSubject,
            certIssuer = certIssuer,
            isDebugCert = isDebugCert,
            isDebuggable = isDebuggable,
            allowBackup = allowBackup,
            permissions = permissions,
            dangerousPermissions = dangerous,
            overallScore = overall,
            riskLevel = riskLevel,
            verdict = verdict,
            staticScore = staticScore,
            runtimeScore = runtimeScore,
            networkScore = networkScore,
            dataScore = dataScore,
            reputationScore = reputationScore,
            executiveSummary = summary,
            findings = findings,
            recommendations = recommendations
        )
    }

    @Suppress("DEPRECATION")
    private fun getPackageInfoCompat(pm: PackageManager, pkg: String, includeCerts: Boolean): PackageInfo {
        val flags = if (includeCerts) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                PackageManager.GET_PERMISSIONS or PackageManager.GET_SIGNING_CERTIFICATES
            } else {
                PackageManager.GET_PERMISSIONS or PackageManager.GET_SIGNATURES
            }
        } else {
            PackageManager.GET_PERMISSIONS
        }

        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            pm.getPackageInfo(pkg, PackageManager.PackageInfoFlags.of(flags.toLong()))
        } else {
            pm.getPackageInfo(pkg, flags)
        }
    }

    private fun extractSigningCertInfo(pInfo: PackageInfo): Triple<String, String, Boolean> {
        return try {
            val sigBytes: ByteArray? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                val signingInfo = pInfo.signingInfo
                val sigs = if (signingInfo?.hasMultipleSigners() == true) {
                    signingInfo.apkContentsSigners
                } else {
                    signingInfo?.signingCertificateHistory
                }
                sigs?.firstOrNull()?.toByteArray()
            } else {
                @Suppress("DEPRECATION")
                pInfo.signatures?.firstOrNull()?.toByteArray()
            }

            if (sigBytes == null) return Triple("Unknown", "Unknown", false)
            val cf = CertificateFactory.getInstance("X.509")
            val cert = cf.generateCertificate(ByteArrayInputStream(sigBytes)) as X509Certificate
            val subject = cert.subjectX500Principal.name
            val issuer = cert.issuerX500Principal.name
            val isDebug = subject.contains("Android Debug", ignoreCase = true)
            Triple(subject, issuer, isDebug)
        } catch (_: Exception) {
            Triple("Certificate Unavailable", "Unknown", false)
        }
    }

    private fun computeSha256(file: File): String {
        return try {
            val md = MessageDigest.getInstance("SHA-256")
            FileInputStream(file).use { fis ->
                val buffer = ByteArray(8192)
                var read = fis.read(buffer)
                while (read != -1) {
                    md.update(buffer, 0, read)
                    read = fis.read(buffer)
                }
            }
            md.digest().joinToString("") { "%02x".format(it) }
        } catch (_: Exception) {
            "unavailable"
        }
    }
}
