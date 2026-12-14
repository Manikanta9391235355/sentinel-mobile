import pytest
from app.services.risk_engine.scorer import risk_scoring_engine

def test_risk_scoring_clean_app():
    findings = []
    telemetry = {
        "permissions": ["android.permission.INTERNET"],
        "dangerous_permissions": [],
        "certificates": {"is_debug_cert": False},
        "hardcoded_ips": []
    }
    ml_pred = {"verdict": "CLEAN", "anomaly_score": 0.05}
    risk = risk_scoring_engine.calculate_risk(findings, telemetry, ml_pred)

    assert risk["risk_level"] == "Low"
    assert risk["verdict"] == "CLEAN"
    assert risk["overall_score"] < 20.0

def test_risk_scoring_malicious_app():
    findings = [
        {"rule_id": "RULE-CODE-001", "category": "code_loading", "severity": "critical"},
        {"rule_id": "RULE-PERM-003", "category": "permissions", "severity": "critical"},
        {"rule_id": "RULE-NET-001", "category": "network", "severity": "high"},
        {"rule_id": "RULE-CERT-001", "category": "anti_analysis", "severity": "high"}
    ]
    telemetry = {
        "permissions": ["android.permission.READ_SMS", "android.permission.SYSTEM_ALERT_WINDOW"],
        "dangerous_permissions": ["android.permission.READ_SMS", "android.permission.SYSTEM_ALERT_WINDOW"],
        "certificates": {"is_debug_cert": True},
        "hardcoded_ips": ["185.220.101.5"]
    }
    ml_pred = {"verdict": "MALICIOUS", "anomaly_score": 0.95}
    risk = risk_scoring_engine.calculate_risk(findings, telemetry, ml_pred)

    assert risk["risk_level"] in ("High", "Critical")
    assert risk["verdict"] in ("SUSPICIOUS", "MALICIOUS")
    assert risk["overall_score"] >= 60.0
