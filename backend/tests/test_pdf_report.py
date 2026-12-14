import os
import pytest
from app.services.reporting.pdf_generator import pdf_generator

def test_generate_pdf_report():
    report_data = {
        "app_asset": {
            "app_name": "Test Application",
            "package_name": "com.test.app",
            "version_name": "1.0.0",
            "sha256": "abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890"
        },
        "risk_assessment": {
            "overall_score": 12.0,
            "risk_level": "Low",
            "verdict": "CLEAN",
            "dimension_scores": {
                "static_analysis": {"score": 10.0, "weighted": 2.0},
                "runtime_behavior": {"score": 10.0, "weighted": 2.5},
                "network_intelligence": {"score": 10.0, "weighted": 2.0},
                "data_exposure": {"score": 15.0, "weighted": 3.75},
                "reputation": {"score": 5.0, "weighted": 0.5}
            }
        },
        "executive_summary": "Automated security verification confirmed zero critical indicators.",
        "findings": [
            {
                "rule_id": "RULE-TEST-001",
                "title": "Clean Signature Verified",
                "category": "security",
                "severity": "INFO",
                "confidence": "Confirmed"
            }
        ],
        "recommendations": ["Maintain standard build signing."]
    }

    pdf_path = pdf_generator.generate_pdf(report_data, "test_report.pdf")
    assert os.path.exists(pdf_path)
    assert os.path.getsize(pdf_path) > 1000  # valid PDF generated
