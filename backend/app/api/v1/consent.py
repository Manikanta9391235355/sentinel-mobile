from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from datetime import datetime, timezone
from typing import List
import uuid

from app.db.session import get_db
from app.models.user import User
from app.models.governance import ConsentRecord, AuditLog
from app.models.scan_job import ScanJob
from app.models.monitoring import MonitoringSession
from app.schemas.consent import ConsentRecordCreate, ConsentRecordResponse, DataExportResponse
from app.api.v1.deps import get_current_user

router = APIRouter(prefix="/consent", tags=["Consent & Privacy"])

@router.get("", response_model=List[ConsentRecordResponse])
async def list_consent_records(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(ConsentRecord).where(ConsentRecord.user_id == current_user.id).order_by(ConsentRecord.granted_at.desc())
    res = await db.execute(stmt)
    return res.scalars().all()

@router.post("", response_model=ConsentRecordResponse)
async def record_consent(
    req: ConsentRecordCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    record = ConsentRecord(
        user_id=current_user.id,
        device_id=req.device_id,
        consent_type=req.consent_type,
        status=req.status,
        scope_description=req.scope_description
    )
    db.add(record)
    
    # Audit log
    audit = AuditLog(
        user_id=current_user.id,
        action="update_consent",
        resource_type="consent_record",
        details={"type": req.consent_type, "status": req.status}
    )
    db.add(audit)
    
    await db.commit()
    await db.refresh(record)
    return record

@router.post("/export", response_model=DataExportResponse)
async def export_user_data(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Retrieve consent history
    c_stmt = select(ConsentRecord).where(ConsentRecord.user_id == current_user.id)
    c_res = await db.execute(c_stmt)
    consents = [
        {"type": c.consent_type, "status": c.status, "granted_at": c.granted_at.isoformat()}
        for c in c_res.scalars().all()
    ]

    # Retrieve scans summary
    s_stmt = select(ScanJob).where(ScanJob.user_id == current_user.id)
    s_res = await db.execute(s_stmt)
    scans = [
        {"id": str(s.id), "status": s.status, "scan_type": s.scan_type, "created_at": s.created_at.isoformat()}
        for s in s_res.scalars().all()
    ]

    # Retrieve monitoring sessions
    m_stmt = select(MonitoringSession).where(MonitoringSession.user_id == current_user.id)
    m_res = await db.execute(m_stmt)
    sessions = [
        {"id": str(m.id), "package": m.target_package_name, "status": m.status, "events": m.total_events_captured}
        for m in m_res.scalars().all()
    ]

    return DataExportResponse(
        user_id=current_user.id,
        email=current_user.email,
        exported_at=datetime.now(timezone.utc),
        consent_history=consents,
        scans_summary=scans,
        monitoring_sessions_summary=sessions
    )

@router.delete("/account")
async def delete_account(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Purge user account
    stmt = delete(User).where(User.id == current_user.id)
    await db.execute(stmt)
    await db.commit()
    return {"status": "ok", "message": "User account and associated telemetry purged permanently."}
