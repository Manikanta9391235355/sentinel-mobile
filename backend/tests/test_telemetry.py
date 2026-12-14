import pytest
from app.core.telemetry import (
    record_scan_metric,
    record_finding_metric,
    format_prometheus_metrics,
    METRIC_SCANS_TOTAL,
    METRIC_FINDINGS_BY_SEVERITY,
)
from app.celery_app import CELERY_AVAILABLE, celery_app


def test_record_telemetry_metrics():
    initial_apk_scans = METRIC_SCANS_TOTAL.get("apk", 0)
    initial_critical_findings = METRIC_FINDINGS_BY_SEVERITY.get("critical", 0)

    record_scan_metric("apk", "completed", 0.42, 5)
    record_finding_metric("critical")
    record_finding_metric("high")

    assert METRIC_SCANS_TOTAL["apk"] == initial_apk_scans + 1
    assert METRIC_FINDINGS_BY_SEVERITY["critical"] == initial_critical_findings + 1

    prom_output = format_prometheus_metrics()
    assert "sentinel_scans_total" in prom_output
    assert "sentinel_findings_total" in prom_output
    assert "sentinel_scan_duration_average_seconds" in prom_output


def test_celery_configuration():
    # If celery is installed, app should be configured
    if CELERY_AVAILABLE:
        assert celery_app is not None
        assert celery_app.main == "sentinel_worker"
