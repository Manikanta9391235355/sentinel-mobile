import logging
from typing import List, Dict, Any
from app.services.threat_engine.rules_catalog import RULES_CATALOG
from app.services.threat_engine.yara_scanner import yara_scanner

logger = logging.getLogger(__name__)

class ThreatRulesEngine:
    """
    Deterministic rules engine that evaluates security telemetry against
    evidence requirements and outputs structured confirmed findings.
    """

    def evaluate_static_telemetry(self, telemetry: Dict[str, Any], file_bytes: bytes = b"") -> List[Dict[str, Any]]:
        findings = []

        # 1. Run YARA Signatures
        if file_bytes:
            yara_matches = yara_scanner.scan_bytes(file_bytes)
            findings.extend(yara_matches)

        # 2. Evaluate Catalog Rules
        permissions = set(telemetry.get("permissions", []))
        dangerous_perms = telemetry.get("dangerous_permissions", [])
        flags = telemetry.get("manifest_flags", {})
        code_ind = telemetry.get("code_indicators", {})
        hardcoded_ips = telemetry.get("hardcoded_ips", [])
        certs = telemetry.get("certificates", {})

        # RULE-PERM-001: Excessive Dangerous Permissions Combo
        sms_perms = {"android.permission.READ_SMS", "android.permission.SEND_SMS", "android.permission.RECEIVE_SMS"}
        contact_perms = {"android.permission.READ_CONTACTS", "android.permission.WRITE_CONTACTS"}
        location_perms = {"android.permission.ACCESS_FINE_LOCATION", "android.permission.ACCESS_COARSE_LOCATION"}

        has_sms = bool(permissions.intersection(sms_perms))
        has_contacts = bool(permissions.intersection(contact_perms))
        has_location = bool(permissions.intersection(location_perms))

        if has_sms and has_contacts and has_location:
            rule = self._get_rule("RULE-PERM-001")
            findings.append({
                "rule_id": rule["rule_id"],
                "title": rule["title"],
                "category": rule["category"],
                "severity": rule["severity"],
                "confidence": rule["confidence"],
                "description": rule["description"],
                "evidence": {
                    "matched_permissions": list(permissions.intersection(sms_perms | contact_perms | location_perms)),
                    "risk_vector": "Coordinated SMS/Contacts/Location exfiltration"
                },
                "remediation": rule["remediation"]
            })

        # RULE-PERM-002: Persistent Background Location
        if "android.permission.ACCESS_BACKGROUND_LOCATION" in permissions:
            rule = self._get_rule("RULE-PERM-002")
            findings.append({
                "rule_id": rule["rule_id"],
                "title": rule["title"],
                "category": rule["category"],
                "severity": rule["severity"],
                "confidence": rule["confidence"],
                "description": rule["description"],
                "evidence": {"permission": "android.permission.ACCESS_BACKGROUND_LOCATION"},
                "remediation": rule["remediation"]
            })

        # RULE-PERM-003: Overlay + Accessibility
        has_overlay = "android.permission.SYSTEM_ALERT_WINDOW" in permissions
        has_accessibility = "android.permission.BIND_ACCESSIBILITY_SERVICE" in permissions
        if has_overlay or has_accessibility:
            rule = self._get_rule("RULE-PERM-003")
            findings.append({
                "rule_id": rule["rule_id"],
                "title": rule["title"],
                "category": rule["category"],
                "severity": rule["severity"],
                "confidence": rule["confidence"],
                "description": rule["description"],
                "evidence": {
                    "overlay_enabled": has_overlay,
                    "accessibility_enabled": has_accessibility
                },
                "remediation": rule["remediation"]
            })

        # RULE-CONF-001: Debuggable
        if flags.get("debuggable") is True:
            rule = self._get_rule("RULE-CONF-001")
            findings.append({
                "rule_id": rule["rule_id"],
                "title": rule["title"],
                "category": rule["category"],
                "severity": rule["severity"],
                "confidence": rule["confidence"],
                "description": rule["description"],
                "evidence": {"android:debuggable": True},
                "remediation": rule["remediation"]
            })

        # RULE-CONF-002: Insecure Backup
        if flags.get("allowBackup") is True:
            rule = self._get_rule("RULE-CONF-002")
            findings.append({
                "rule_id": rule["rule_id"],
                "title": rule["title"],
                "category": rule["category"],
                "severity": rule["severity"],
                "confidence": rule["confidence"],
                "description": rule["description"],
                "evidence": {"android:allowBackup": True},
                "remediation": rule["remediation"]
            })

        # RULE-CONF-003: Cleartext Traffic
        if flags.get("usesCleartextTraffic") is True:
            rule = self._get_rule("RULE-CONF-003")
            findings.append({
                "rule_id": rule["rule_id"],
                "title": rule["title"],
                "category": rule["category"],
                "severity": rule["severity"],
                "confidence": rule["confidence"],
                "description": rule["description"],
                "evidence": {"android:usesCleartextTraffic": True},
                "remediation": rule["remediation"]
            })

        # RULE-CODE-001: Dynamic Code Loading
        dcl_matches = code_ind.get("dynamic_code_loading", [])
        if dcl_matches:
            rule = self._get_rule("RULE-CODE-001")
            findings.append({
                "rule_id": rule["rule_id"],
                "title": rule["title"],
                "category": rule["category"],
                "severity": rule["severity"],
                "confidence": rule["confidence"],
                "description": rule["description"],
                "evidence": {"detected_apis": dcl_matches},
                "remediation": rule["remediation"]
            })

        # RULE-CODE-002: Shell Execution
        shell_matches = code_ind.get("arbitrary_execution", [])
        if shell_matches:
            rule = self._get_rule("RULE-CODE-002")
            findings.append({
                "rule_id": rule["rule_id"],
                "title": rule["title"],
                "category": rule["category"],
                "severity": rule["severity"],
                "confidence": rule["confidence"],
                "description": rule["description"],
                "evidence": {"detected_exec_apis": shell_matches},
                "remediation": rule["remediation"]
            })

        # RULE-NET-001: Hardcoded IPs
        if hardcoded_ips:
            rule = self._get_rule("RULE-NET-001")
            findings.append({
                "rule_id": rule["rule_id"],
                "title": rule["title"],
                "category": rule["category"],
                "severity": rule["severity"],
                "confidence": rule["confidence"],
                "description": rule["description"],
                "evidence": {"hardcoded_ip_list": hardcoded_ips[:5]},
                "remediation": rule["remediation"]
            })

        # RULE-CERT-001: Debug Keystore
        if certs.get("is_debug_cert") is True:
            rule = self._get_rule("RULE-CERT-001")
            findings.append({
                "rule_id": rule["rule_id"],
                "title": rule["title"],
                "category": rule["category"],
                "severity": rule["severity"],
                "confidence": rule["confidence"],
                "description": rule["description"],
                "evidence": certs,
                "remediation": rule["remediation"]
            })

        # RULE-IOS-001: ATS Exceptions
        if flags.get("allows_arbitrary_loads") is True:
            rule = self._get_rule("RULE-IOS-001")
            findings.append({
                "rule_id": rule["rule_id"],
                "title": rule["title"],
                "category": rule["category"],
                "severity": rule["severity"],
                "confidence": rule["confidence"],
                "description": rule["description"],
                "evidence": {"NSAllowsArbitraryLoads": True},
                "remediation": rule["remediation"]
            })

        return findings

    def _get_rule(self, rule_id: str) -> Dict[str, Any]:
        for r in RULES_CATALOG:
            if r["rule_id"] == rule_id:
                return r
        return {
            "rule_id": rule_id,
            "title": "Custom Security Finding",
            "category": "security",
            "severity": "medium",
            "confidence": "confirmed",
            "description": "Detected security pattern matching detection rule.",
            "remediation": "Audit and remediate affected component."
        }

threat_rules_engine = ThreatRulesEngine()
