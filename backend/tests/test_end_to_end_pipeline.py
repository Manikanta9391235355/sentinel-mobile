import pytest
import os
import uuid
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from app.db.base import Base
from app.models.user import User
from app.models.app_asset import AppAsset
from app.models.scan_job import ScanJob
from app.models.report import Report
from app.models.risk import RiskAssessment
from app.services.scan_orchestrator import scan_orchestrator
from app.core.storage import storage_service


class SyncToAsyncSessionAdapter:
    def __init__(self, sync_session: Session):
        self.session = sync_session

    async def execute(self, stmt):
        return self.session.execute(stmt)

    async def commit(self):
        self.session.commit()

    async def refresh(self, obj):
        self.session.refresh(obj)

    def add(self, obj):
        self.session.add(obj)


@pytest.mark.asyncio
async def test_end_to_end_vertical_slice():
    """
    Demonstrates the full production flow:
    Upload APK -> Calculate SHA-256 -> Analyse application -> Extract findings ->
    Calculate risk -> Generate report -> Verify report structure and PDF.
    """
    engine = create_engine("sqlite:///:memory:", echo=False)
    Base.metadata.create_all(engine)
    SyncSessionLocal = sessionmaker(bind=engine)
    session = SyncSessionLocal()
    db = SyncToAsyncSessionAdapter(session)

    # Create test user
    user = User(
        email="analyst@sentinelmobile.org",
        hashed_password="dummy_hash_for_test",
        full_name="Chief Security Analyst",
        role="security_analyst"
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)

    # 2. Upload APK binary
    apk_path = "samples/malicious_bankbot_sample.apk"
    assert os.path.exists(apk_path), "Sample APK must exist"
    
    with open(apk_path, "rb") as f:
        content = f.read()

    storage_path, sha256, sha1, md5, file_size = storage_service.store_uploaded_file(content, "bankbot.apk")
    
    # 3. Register AppAsset
    app_asset = AppAsset(
        sha256=sha256,
        sha1=sha1,
        md5=md5,
        file_name="bankbot.apk",
        file_size_bytes=file_size,
        file_type="apk",
        package_name="com.evilcorp.trojan.bankbot",
        app_name="BankBot Sample",
        storage_path=storage_path
    )
    db.add(app_asset)
    await db.commit()
    await db.refresh(app_asset)

    # 4. Create ScanJob
    scan_job = ScanJob(
        app_asset_id=app_asset.id,
        user_id=user.id,
        scan_type="instant",
        status="pending",
        progress_pct=0,
        current_stage="validation"
    )
    db.add(scan_job)
    await db.commit()
    await db.refresh(scan_job)

    # 5. Execute Scan Orchestrator (Full Vertical Slice)
    report = await scan_orchestrator.execute_scan(db, scan_job.id)

    # 6. Verify Results
    assert report is not None
    assert report.scan_job_id == scan_job.id
    assert scan_job.status == "completed"
    assert scan_job.progress_pct == 100
    assert len(scan_job.timeline_events) == 9  # all 9 stages passed

    # Verify findings extracted
    assert len(scan_job.findings) > 0
    rule_ids = [f.rule_id for f in scan_job.findings]
    assert "RULE-PERM-001" in rule_ids or "RULE-PERM-003" in rule_ids

    # Verify Risk Assessment
    assert scan_job.risk_assessment is not None
    assert scan_job.risk_assessment.overall_score >= 50.0  # flagged as high/critical
    assert scan_job.risk_assessment.verdict in ("SUSPICIOUS", "MALICIOUS")

    # Verify PDF Report Generated
    assert report.pdf_storage_path is not None
    assert os.path.exists(report.pdf_storage_path)
