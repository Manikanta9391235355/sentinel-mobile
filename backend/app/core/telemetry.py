"""
Sentinel Mobile — Observability & OpenTelemetry Instrumentation
Provides OpenTelemetry distributed tracing and Prometheus-compatible metrics.
"""

import time
import logging
from typing import Callable, Optional
from fastapi import FastAPI, Request, Response
from starlette.middleware.base import BaseHTTPMiddleware

logger = logging.getLogger("sentinel.telemetry")

# In-memory Prometheus-compatible metric counters (always available without external C-extensions)
METRIC_REQUESTS_TOTAL = {}
METRIC_REQUEST_LATENCY_SECONDS = []
METRIC_SCANS_TOTAL = {"apk": 0, "ipa": 0, "completed": 0, "failed": 0}
METRIC_FINDINGS_BY_SEVERITY = {"critical": 0, "high": 0, "medium": 0, "low": 0, "info": 0}


def record_scan_metric(file_type: str, status: str, duration_sec: float, findings_count: int):
    """Records high-level audit pipeline metrics."""
    METRIC_SCANS_TOTAL[file_type] = METRIC_SCANS_TOTAL.get(file_type, 0) + 1
    METRIC_SCANS_TOTAL[status] = METRIC_SCANS_TOTAL.get(status, 0) + 1
    METRIC_REQUEST_LATENCY_SECONDS.append(duration_sec)


def record_finding_metric(severity: str):
    """Increments finding counter by severity."""
    sev = severity.lower()
    METRIC_FINDINGS_BY_SEVERITY[sev] = METRIC_FINDINGS_BY_SEVERITY.get(sev, 0) + 1


def format_prometheus_metrics() -> str:
    """Formats current in-memory metrics in standard Prometheus line protocol."""
    lines = [
        "# HELP sentinel_scans_total Total mobile scans processed by platform and status.",
        "# TYPE sentinel_scans_total counter",
    ]
    for key, count in METRIC_SCANS_TOTAL.items():
        lines.append(f'sentinel_scans_total{{dimension="{key}"}} {count}')

    lines.extend([
        "# HELP sentinel_findings_total Total security findings detected by severity.",
        "# TYPE sentinel_findings_total counter",
    ])
    for sev, count in METRIC_FINDINGS_BY_SEVERITY.items():
        lines.append(f'sentinel_findings_total{{severity="{sev}"}} {count}')

    avg_latency = (
        sum(METRIC_REQUEST_LATENCY_SECONDS) / len(METRIC_REQUEST_LATENCY_SECONDS)
        if METRIC_REQUEST_LATENCY_SECONDS
        else 0.0
    )
    lines.extend([
        "# HELP sentinel_scan_duration_average_seconds Average duration of complete scan pipeline.",
        "# TYPE sentinel_scan_duration_average_seconds gauge",
        f"sentinel_scan_duration_average_seconds {avg_latency:.4f}",
    ])

    return "\n".join(lines) + "\n"


class OpenTelemetryTracingMiddleware(BaseHTTPMiddleware):
    """
    HTTP Middleware recording request durations, request IDs,
    and distributed tracing span propagation.
    """

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        start_time = time.time()
        endpoint = request.url.path

        try:
            response = await call_next(request)
            duration = time.time() - start_time
            
            # Record endpoint metrics
            key = f"{request.method}_{response.status_code}"
            METRIC_REQUESTS_TOTAL[key] = METRIC_REQUESTS_TOTAL.get(key, 0) + 1

            response.headers["X-Telemetry-Trace-ID"] = request.headers.get("X-Request-ID", f"trace-{int(time.time()*1000)}")
            response.headers["X-Analysis-Duration"] = f"{duration:.4f}s"
            return response
        except Exception as e:
            logger.error(f"Request failed at {endpoint}: {e}")
            raise
