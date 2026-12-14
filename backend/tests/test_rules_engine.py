import pytest
from app.services.threat_engine.rules_engine import threat_rules_engine

def test_rules_clean_telemetry():
    telemetry = {
        "permissions": ["android.permission.INTERNET"],
        "dangerous_permissions": [],
        "manifest_flags": {"debuggable": False, "allowBackup": False},
        "code_indicators": {},
        "hardcoded_ips": [],
        "certificates": {"is_debug_cert": False}
    }
    findings = threat_rules_engine.evaluate_static_telemetry(telemetry, b"")
    assert len(findings) == 0

def test_rules_malicious_telemetry():
    telemetry = {
        "permissions": [
            "android.permission.READ_SMS", "android.permission.SEND_SMS",
            "android.permission.READ_CONTACTS", "android.permission.ACCESS_FINE_LOCATION",
            "android.permission.SYSTEM_ALERT_WINDOW", "android.permission.BIND_ACCESSIBILITY_SERVICE"
        ],
        "dangerous_permissions": ["android.permission.READ_SMS", "android.permission.SYSTEM_ALERT_WINDOW"],
        "manifest_flags": {
            "debuggable": True,
            "allowBackup": True,
            "usesCleartextTraffic": True
        },
        "code_indicators": {
            "dynamic_code_loading": ["DexClassLoader"],
            "arbitrary_execution": ["/system/bin/su"]
        },
        "hardcoded_ips": ["185.220.101.5"],
        "certificates": {"is_debug_cert": True}
    }
    findings = threat_rules_engine.evaluate_static_telemetry(telemetry, b"")
    rule_ids = [f["rule_id"] for f in findings]

    assert "RULE-PERM-001" in rule_ids  # Dangerous combo
    assert "RULE-PERM-003" in rule_ids  # Overlay + Accessibility
    assert "RULE-CONF-001" in rule_ids  # Debuggable
    assert "RULE-CODE-001" in rule_ids  # DCL
    assert "RULE-NET-001" in rule_ids   # Hardcoded IPs
    assert "RULE-CERT-001" in rule_ids  # Debug Cert
