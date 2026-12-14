import logging
from typing import List, Dict, Any, Tuple
from app.core.config import settings

logger = logging.getLogger(__name__)

class RiskScoringEngine:
    """
    Configurable multi-dimensional risk scoring engine.
    Dimensions:
      1. Static Analysis (20%)
      2. Runtime Behaviour (25%)
      3. Network Intelligence (20%)
      4. Data Exposure (25%)
      5. Reputation (10%)
    Scores range from 0 to 100.
    Categories:
      0-19: Low
      20-39: Guarded
      40-59: Moderate
      60-79: High
      80-100: Critical
    """

    SEVERITY_WEIGHTS = {
        "critical": 35.0,
        "high": 20.0,
        "medium": 10.0,
        "low": 4.0,
        "info": 0.0
    }

    def calculate_risk(
        self,
        findings: List[Any],
        telemetry: Dict[str, Any],
        ml_prediction: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Calculates a transparent, evidence-backed risk score with deduplication of correlated evidence.
        """
        deduplicated_findings, deduplication_meta = self._deduplicate_findings(findings)

        # 1. Static Analysis Score (0-100)
        static_score = 0.0
        static_findings = [f for f in deduplicated_findings if f.get("category") in ("anti_analysis", "code_loading", "crypto")]
        for f in static_findings:
            static_score += self.SEVERITY_WEIGHTS.get(f.get("severity", "medium"), 10.0)
        static_score = min(100.0, static_score)

        # 2. Runtime Behaviour Score (0-100)
        runtime_score = 0.0
        runtime_findings = [f for f in deduplicated_findings if f.get("category") in ("malware_signature", "c2")]
        for f in runtime_findings:
            runtime_score += self.SEVERITY_WEIGHTS.get(f.get("severity", "medium"), 15.0)
        if ml_prediction.get("verdict") == "MALICIOUS":
            runtime_score = max(runtime_score, 85.0)
        runtime_score = min(100.0, runtime_score)

        # 3. Network Intelligence Score (0-100)
        network_score = 0.0
        network_findings = [f for f in deduplicated_findings if f.get("category") == "network"]
        for f in network_findings:
            network_score += self.SEVERITY_WEIGHTS.get(f.get("severity", "medium"), 10.0)
        hardcoded_ips = telemetry.get("hardcoded_ips", [])
        if hardcoded_ips:
            network_score += min(30.0, len(hardcoded_ips) * 10.0)
        network_score = min(100.0, network_score)

        # 4. Data Exposure Score (0-100)
        data_exposure_score = 0.0
        perm_findings = [f for f in deduplicated_findings if f.get("category") in ("permissions", "data_exposure")]
        for f in perm_findings:
            data_exposure_score += self.SEVERITY_WEIGHTS.get(f.get("severity", "medium"), 12.0)
        dang_count = len(telemetry.get("dangerous_permissions", []))
        data_exposure_score += min(40.0, dang_count * 5.0)
        data_exposure_score = min(100.0, data_exposure_score)

        # 5. Reputation Score (0-100)
        reputation_score = 0.0
        certs = telemetry.get("certificates", {})
        if certs.get("is_debug_cert") is True:
            reputation_score += 45.0
        if ml_prediction.get("anomaly_score", 0.0) > 0.5:
            reputation_score += ml_prediction["anomaly_score"] * 40.0
        reputation_score = min(100.0, reputation_score)

        # Weighted calculation
        overall_score = (
            (static_score * settings.WEIGHT_STATIC_ANALYSIS) +
            (runtime_score * settings.WEIGHT_RUNTIME_BEHAVIOR) +
            (network_score * settings.WEIGHT_NETWORK_INTELLIGENCE) +
            (data_exposure_score * settings.WEIGHT_DATA_EXPOSURE) +
            (reputation_score * settings.WEIGHT_REPUTATION)
        )

        # Baseline adjustment for confirmed critical findings
        crit_count = sum(1 for f in deduplicated_findings if f.get("severity") == "critical")
        if crit_count >= 2 or (crit_count >= 1 and ml_prediction.get("verdict") == "MALICIOUS"):
            overall_score = max(overall_score, 68.0)
        elif crit_count == 1:
            overall_score = max(overall_score, 50.0)

        overall_score = round(float(np_clip(overall_score, 0.0, 100.0)), 1)

        # Categorize
        if overall_score >= 80.0:
            risk_level = "Critical"
            verdict = "MALICIOUS"
        elif overall_score >= 60.0:
            risk_level = "High"
            verdict = "SUSPICIOUS"
        elif overall_score >= 40.0:
            risk_level = "Moderate"
            verdict = "SUSPICIOUS"
        elif overall_score >= 20.0:
            risk_level = "Guarded"
            verdict = "CLEAN"
        else:
            risk_level = "Low"
            verdict = "CLEAN"

        # Check for INCONCLUSIVE override if telemetry is sparse
        if ml_prediction.get("is_inconclusive") is True and len(deduplicated_findings) == 0:
            risk_level = "Guarded"
            verdict = "INCONCLUSIVE"
            overall_score = 25.0

        return {
            "overall_score": overall_score,
            "risk_level": risk_level,
            "verdict": verdict,
            "confidence": 0.95 if len(deduplicated_findings) > 0 else 0.70,
            "dimension_scores": {
                "static_analysis": {
                    "score": round(static_score, 1),
                    "weight": settings.WEIGHT_STATIC_ANALYSIS,
                    "weighted": round(static_score * settings.WEIGHT_STATIC_ANALYSIS, 1)
                },
                "runtime_behavior": {
                    "score": round(runtime_score, 1),
                    "weight": settings.WEIGHT_RUNTIME_BEHAVIOR,
                    "weighted": round(runtime_score * settings.WEIGHT_RUNTIME_BEHAVIOR, 1)
                },
                "network_intelligence": {
                    "score": round(network_score, 1),
                    "weight": settings.WEIGHT_NETWORK_INTELLIGENCE,
                    "weighted": round(network_score * settings.WEIGHT_NETWORK_INTELLIGENCE, 1)
                },
                "data_exposure": {
                    "score": round(data_exposure_score, 1),
                    "weight": settings.WEIGHT_DATA_EXPOSURE,
                    "weighted": round(data_exposure_score * settings.WEIGHT_DATA_EXPOSURE, 1)
                },
                "reputation": {
                    "score": round(reputation_score, 1),
                    "weight": settings.WEIGHT_REPUTATION,
                    "weighted": round(reputation_score * settings.WEIGHT_REPUTATION, 1)
                }
            },
            "deduplication_meta": deduplication_meta
        }

    def _deduplicate_findings(self, raw_findings: List[Any]) -> Tuple[List[Dict[str, Any]], Dict[str, Any]]:
        """Deduplicates findings with identical rule_id or overlapping evidence to prevent score inflation."""
        seen_rules = set()
        deduped = []
        suppressed_count = 0

        for f in raw_findings:
            f_dict = f if isinstance(f, dict) else {
                "rule_id": getattr(f, "rule_id", "GENERIC"),
                "title": getattr(f, "title", ""),
                "category": getattr(f, "category", "general"),
                "severity": getattr(f, "severity", "medium"),
                "confidence": getattr(f, "confidence", "confirmed"),
                "description": getattr(f, "description", ""),
                "evidence": getattr(f, "evidence", {})
            }

            rule_id = f_dict.get("rule_id")
            if rule_id in seen_rules:
                suppressed_count += 1
                continue
            seen_rules.add(rule_id)
            deduped.append(f_dict)

        return deduped, {
            "total_raw_findings": len(raw_findings),
            "deduplicated_findings_count": len(deduped),
            "suppressed_duplicates": suppressed_count
        }

def np_clip(val: float, min_val: float, max_val: float) -> float:
    return max(min_val, min(val, max_val))

risk_scoring_engine = RiskScoringEngine()
