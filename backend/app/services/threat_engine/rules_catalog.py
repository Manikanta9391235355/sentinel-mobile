from typing import List, Dict, Any

RULES_CATALOG: List[Dict[str, Any]] = [
    {
        "rule_id": "RULE-PERM-001",
        "title": "High-Risk Dangerous Permissions Combination",
        "category": "permissions",
        "severity": "high",
        "confidence": "confirmed",
        "version": "1.0",
        "description": "The application requests an excessive combination of sensitive permissions commonly leveraged by banking trojans and spyware (SMS access, Contacts, and Location).",
        "required_evidence": ["permissions"],
        "remediation": "Apply the principle of least privilege. Remove SMS and contact harvesting permissions unless essential for core features."
    },
    {
        "rule_id": "RULE-PERM-002",
        "title": "Persistent Background Location Tracking",
        "category": "permissions",
        "severity": "medium",
        "confidence": "confirmed",
        "version": "1.0",
        "description": "The application requests ACCESS_BACKGROUND_LOCATION, granting the ability to track device physical location without user awareness.",
        "required_evidence": ["permissions"],
        "remediation": "Request foreground location only when the user is actively engaging with the feature."
    },
    {
        "rule_id": "RULE-PERM-003",
        "title": "Overlay Attack & Accessibility Service Threat",
        "category": "permissions",
        "severity": "critical",
        "confidence": "confirmed",
        "version": "1.0",
        "description": "The application requests SYSTEM_ALERT_WINDOW and/or BIND_ACCESSIBILITY_SERVICE. This combination allows drawing transparent overlays over banking apps and keystroke logging.",
        "required_evidence": ["permissions"],
        "remediation": "Remove SYSTEM_ALERT_WINDOW and accessibility binding unless the app is an assistive tool officially certified by Google Play."
    },
    {
        "rule_id": "RULE-CONF-001",
        "title": "Application Distributed in Debuggable State",
        "category": "anti_analysis",
        "severity": "high",
        "confidence": "confirmed",
        "version": "1.0",
        "description": "The application manifest specifies android:debuggable='true'. This enables remote memory attachment, arbitrary breakpoint execution, and credential dumping.",
        "required_evidence": ["manifest_flags"],
        "remediation": "Set android:debuggable='false' in your release AndroidManifest.xml and Gradle buildType."
    },
    {
        "rule_id": "RULE-CONF-002",
        "title": "Insecure Application Backup Flag Enabled",
        "category": "data_exposure",
        "severity": "medium",
        "confidence": "confirmed",
        "version": "1.0",
        "description": "android:allowBackup is set to true. Attackers with ADB access can extract private databases, SharedPreferences, and tokens via adb backup.",
        "required_evidence": ["manifest_flags"],
        "remediation": "Set android:allowBackup='false' or configure a secure BackupAgent with strict resource exclusions."
    },
    {
        "rule_id": "RULE-CONF-003",
        "title": "Cleartext HTTP Traffic Permitted",
        "category": "network",
        "severity": "medium",
        "confidence": "confirmed",
        "version": "1.0",
        "description": "The application allows unencrypted HTTP communications (usesCleartextTraffic='true'). All plaintext network traffic is susceptible to MITM interception.",
        "required_evidence": ["manifest_flags"],
        "remediation": "Enforce strict HTTPS by configuring a Network Security Config rejecting cleartext."
    },
    {
        "rule_id": "RULE-CODE-001",
        "title": "Dynamic Untrusted Code Loading (DCL)",
        "category": "code_loading",
        "severity": "critical",
        "confidence": "confirmed",
        "version": "1.0",
        "description": "Identified references to DexClassLoader or InMemoryDexClassLoader. Malware frequently uses dynamic code loading to download secondary encrypted payloads post-installation.",
        "required_evidence": ["code_indicators"],
        "remediation": "Bundle all executable logic in the official APK/AAB distribution rather than downloading dynamic DEX/JAR files."
    },
    {
        "rule_id": "RULE-CODE-002",
        "title": "Arbitrary Shell Execution Mechanism",
        "category": "code_loading",
        "severity": "high",
        "confidence": "confirmed",
        "version": "1.0",
        "description": "Direct invocation of Runtime.getRuntime().exec() or ProcessBuilder targeting /system/bin/sh or su binaries detected.",
        "required_evidence": ["code_indicators"],
        "remediation": "Use official Android SDK platform APIs rather than executing low-level shell commands."
    },
    {
        "rule_id": "RULE-NET-001",
        "title": "Hardcoded Non-Standard IP Endpoint",
        "category": "c2",
        "severity": "high",
        "confidence": "confirmed",
        "version": "1.0",
        "description": "Hardcoded direct IPv4 addresses detected in executable bytecodes. Legitimate mobile applications typically communicate via TLS domain names rather than bare IPs.",
        "required_evidence": ["hardcoded_ips"],
        "remediation": "Route all outbound communication through certified corporate domain names with TLS certificates."
    },
    {
        "rule_id": "RULE-CERT-001",
        "title": "Signed with Insecure Android Debug Keystore",
        "category": "anti_analysis",
        "severity": "high",
        "confidence": "confirmed",
        "version": "1.0",
        "description": "The application is signed with the default publicly-known Android Debug certificate (CN=Android Debug). Applications signed with debug keys must never be deployed.",
        "required_evidence": ["certificates"],
        "remediation": "Generate a private PKCS#12 release keystore and sign the application with apksigner v2/v3/v4."
    },
    {
        "rule_id": "RULE-IOS-001",
        "title": "App Transport Security (ATS) Insecure Exceptions",
        "category": "network",
        "severity": "high",
        "confidence": "confirmed",
        "version": "1.0",
        "description": "The iOS Info.plist has NSAllowsArbitraryLoads enabled, completely disabling Apple's App Transport Security and allowing unencrypted HTTP connections.",
        "required_evidence": ["manifest_flags"],
        "remediation": "Remove NSAllowsArbitraryLoads and enforce strict TLS 1.3 with forward secrecy."
    }
]
