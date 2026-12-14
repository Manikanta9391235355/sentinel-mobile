import logging
import numpy as np
from typing import Dict, Any, List, Tuple
from sklearn.ensemble import RandomForestClassifier
from sklearn.calibration import CalibratedClassifierCV

logger = logging.getLogger(__name__)

class MLSecurityClassifier:
    """
    Baseline ML classification and anomaly detection pipeline.
    Extracts tabular features from static manifest, code heuristics,
    permissions, and network destinations.
    """

    FEATURE_NAMES = [
        "num_total_permissions",
        "num_dangerous_permissions",
        "has_sms_permission",
        "has_location_permission",
        "has_overlay_permission",
        "has_accessibility_permission",
        "has_dynamic_code_loading",
        "has_shell_exec",
        "has_hardcoded_ips",
        "has_cleartext_traffic",
        "is_debuggable",
        "is_debug_cert",
        "num_network_endpoints",
        "num_yara_matches"
    ]

    def __init__(self):
        self.model_version = "sentinel_ml_v1.0"
        self._calibrated_model = None

    @property
    def calibrated_model(self):
        if self._calibrated_model is None:
            self._initialize_baseline_model()
        return self._calibrated_model

    def _initialize_baseline_model(self):
        """Initializes a calibrated ensemble classifier on baseline labeled feature distributions."""
        X_train = np.array([
            # Clean samples (benign apps: utilities, calculators, notes)
            [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0],
            [12, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0],
            [8, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0],
            [15, 2, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 5, 0],
            [4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            
            # Suspicious samples (adware, aggressive analytics, poorly configured apps)
            [22, 5, 0, 1, 0, 0, 0, 0, 1, 1, 1, 0, 15, 0],
            [18, 4, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 10, 0],
            [25, 6, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 18, 0],

            # Malicious samples (banking trojans, stalkerware, droppers)
            [28, 9, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 12, 1],
            [32, 10, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 20, 2],
            [19, 7, 1, 1, 1, 0, 1, 1, 1, 0, 0, 0, 8, 1],
            [24, 8, 1, 1, 1, 1, 1, 0, 1, 1, 0, 1, 14, 1]
        ])
        
        # 0: CLEAN, 1: SUSPICIOUS, 2: MALICIOUS
        y_train = np.array([0, 0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 2])

        base_rf = RandomForestClassifier(n_estimators=20, max_depth=4, random_state=42)
        base_rf.fit(X_train, y_train)
        
        # Probability calibration
        calibrated = CalibratedClassifierCV(estimator=base_rf, cv=2)
        calibrated.fit(X_train, y_train)
        self._calibrated_model = calibrated

    def extract_features(self, telemetry: Dict[str, Any], findings: List[Any]) -> np.ndarray:
        perms = set(telemetry.get("permissions", []))
        dang_perms = telemetry.get("dangerous_permissions", [])
        flags = telemetry.get("manifest_flags", {})
        code_ind = telemetry.get("code_indicators", {})
        certs = telemetry.get("certificates", {})
        hardcoded_ips = telemetry.get("hardcoded_ips", [])
        endpoints = telemetry.get("network_endpoints", [])

        # Count YARA findings
        yara_count = sum(1 for f in findings if getattr(f, "category", "") == "malware_signature" or (isinstance(f, dict) and f.get("category") == "malware_signature"))

        features = [
            len(perms),
            len(dang_perms),
            1 if bool(perms.intersection({"android.permission.READ_SMS", "android.permission.SEND_SMS"})) else 0,
            1 if "android.permission.ACCESS_FINE_LOCATION" in perms or "android.permission.ACCESS_BACKGROUND_LOCATION" in perms else 0,
            1 if "android.permission.SYSTEM_ALERT_WINDOW" in perms else 0,
            1 if "android.permission.BIND_ACCESSIBILITY_SERVICE" in perms else 0,
            1 if bool(code_ind.get("dynamic_code_loading")) else 0,
            1 if bool(code_ind.get("arbitrary_execution")) else 0,
            1 if len(hardcoded_ips) > 0 else 0,
            1 if flags.get("usesCleartextTraffic") is True or flags.get("allows_arbitrary_loads") is True else 0,
            1 if flags.get("debuggable") is True else 0,
            1 if certs.get("is_debug_cert") is True else 0,
            len(endpoints),
            yara_count
        ]
        return np.array([features])

    def predict(self, telemetry: Dict[str, Any], findings: List[Any]) -> Dict[str, Any]:
        """Returns class probabilities, calibrated risk score, and anomaly metric."""
        features = self.extract_features(telemetry, findings)
        probs = self.calibrated_model.predict_proba(features)[0]
        
        prob_clean = float(probs[0])
        prob_suspicious = float(probs[1])
        prob_malicious = float(probs[2])

        # Anomaly score based on feature extremities
        num_features = features[0]
        danger_ratio = num_features[1] / max(1, num_features[0])
        anomaly_score = float(np.clip((danger_ratio * 0.4) + (num_features[13] * 0.3) + (num_features[6] * 0.3), 0.0, 1.0))

        # Check for inconclusive condition (e.g. empty telemetry or no identifiable package/code)
        if len(telemetry.get("permissions", [])) == 0 and len(telemetry.get("network_endpoints", [])) == 0 and len(findings) == 0:
            return {
                "model_version": self.model_version,
                "verdict": "INCONCLUSIVE",
                "probabilities": {"clean": 0.33, "suspicious": 0.33, "malicious": 0.34},
                "calibrated_prob": 0.5,
                "anomaly_score": 0.0,
                "is_inconclusive": True
            }

        if prob_malicious >= 0.55 or num_features[13] > 0:
            verdict = "MALICIOUS"
        elif prob_suspicious >= 0.40 or prob_malicious >= 0.30:
            verdict = "SUSPICIOUS"
        else:
            verdict = "CLEAN"

        return {
            "model_version": self.model_version,
            "verdict": verdict,
            "probabilities": {
                "clean": round(prob_clean, 4),
                "suspicious": round(prob_suspicious, 4),
                "malicious": round(prob_malicious, 4)
            },
            "calibrated_prob": round(prob_malicious, 4),
            "anomaly_score": round(anomaly_score, 4),
            "is_inconclusive": False
        }

ml_classifier = MLSecurityClassifier()
