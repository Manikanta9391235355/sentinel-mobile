"""
Sentinel Mobile — Celery Distributed Task Worker
Handles asynchronous scan execution, periodic monitoring rollups, and threat feed synchronization.
"""

import os
import logging
from typing import Dict, Any

try:
    from celery import Celery
    CELERY_AVAILABLE = True
except ImportError:
    CELERY_AVAILABLE = False
    Celery = None

from app.core.config import settings

logger = logging.getLogger("sentinel.celery")

# Initialize Celery app instance
celery_app = None

if CELERY_AVAILABLE:
    celery_app = Celery(
        "sentinel_worker",
        broker=settings.REDIS_URL,
        backend=settings.REDIS_URL,
        include=["app.celery_app"]
    )

    celery_app.conf.update(
        task_serializer="json",
        accept_content=["json"],
        result_serializer="json",
        timezone="UTC",
        enable_utc=True,
        task_track_started=True,
        task_time_limit=300,  # 5 minutes maximum for scan jobs
        worker_prefetch_multiplier=1,
    )


def run_async_scan(scan_job_id: str) -> Dict[str, Any]:
    """
    Entrypoint for asynchronous scan orchestration.
    Can be executed via Celery worker or FastAPI BackgroundTasks fallback.
    """
    import asyncio
    from app.db.session import AsyncSessionLocal
    from app.services.scan_orchestrator import scan_orchestrator
    import uuid

    job_uuid = uuid.UUID(scan_job_id) if isinstance(scan_job_id, str) else scan_job_id

    async def _execute():
        async with AsyncSessionLocal() as session:
            report = await scan_orchestrator.execute_scan(session, job_uuid)
            return {
                "scan_job_id": str(job_uuid),
                "report_id": str(report.id),
                "title": report.title,
                "status": "completed"
            }

    return asyncio.run(_execute())


if CELERY_AVAILABLE and celery_app:
    @celery_app.task(name="tasks.execute_mobile_scan", bind=True, max_retries=2)
    def celery_execute_mobile_scan(self, scan_job_id: str):
        logger.info(f"Celery worker received scan job: {scan_job_id}")
        try:
            return run_async_scan(scan_job_id)
        except Exception as exc:
            logger.error(f"Celery scan job {scan_job_id} failed: {exc}", exc_info=True)
            self.retry(exc=exc, countdown=10)
