from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime, timedelta, timezone
from typing import List
import uuid

from app.db.session import get_db
from app.models.user import User
from app.models.device import Device
from app.models.monitoring import MonitoringSession, BehaviorEvent
from app.models.alert import Alert
from app.schemas.monitoring import (
    MonitoringSessionCreate, MonitoringSessionResponse,
    BehaviorEventCreate, BehaviorEventResponse
)
from app.api.v1.deps import get_current_user

router = APIRouter(prefix="/monitoring", tags=["Behavior Monitoring"])

@router.post("/sessions", response_model=MonitoringSessionResponse)
async def create_monitoring_session(
    req: MonitoringSessionCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if req.session_duration_hours not in (24, 48, 72):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Valid monitoring durations are 24, 48, or 72 hours."
        )

    # Verify device exists and belongs to user
    dev_stmt = select(Device).where(Device.id == req.device_id, Device.user_id == current_user.id)
    dev_res = await db.execute(dev_stmt)
    device = dev_res.scalar_one_or_none()
    if not device:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Device not found.")

    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(hours=req.session_duration_hours)

    session = MonitoringSession(
        device_id=req.device_id,
        user_id=current_user.id,
        target_package_name=req.target_package_name,
        session_duration_hours=req.session_duration_hours,
        status="active",
        consent_given_at=now,
        started_at=now,
        expires_at=expires_at,
        total_events_captured=0
    )
    db.add(session)
    await db.commit()
    await db.refresh(session)
    return session

@router.get("/sessions", response_model=List[MonitoringSessionResponse])
async def list_monitoring_sessions(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(MonitoringSession).where(MonitoringSession.user_id == current_user.id).order_by(MonitoringSession.created_at.desc())
    res = await db.execute(stmt)
    return res.scalars().all()

@router.get("/sessions/{session_id}", response_model=MonitoringSessionResponse)
async def get_monitoring_session(
    session_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(MonitoringSession).where(MonitoringSession.id == session_id, MonitoringSession.user_id == current_user.id)
    res = await db.execute(stmt)
    session = res.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found.")
    return session

@router.post("/sessions/{session_id}/stop", response_model=MonitoringSessionResponse)
async def stop_monitoring_session(
    session_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(MonitoringSession).where(MonitoringSession.id == session_id, MonitoringSession.user_id == current_user.id)
    res = await db.execute(stmt)
    session = res.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found.")

    session.status = "completed"
    await db.commit()
    await db.refresh(session)
    return session

@router.post("/sessions/{session_id}/events", response_model=dict)
async def ingest_behavior_events(
    session_id: uuid.UUID,
    events: List[BehaviorEventCreate],
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(MonitoringSession).where(MonitoringSession.id == session_id, MonitoringSession.user_id == current_user.id)
    res = await db.execute(stmt)
    session = res.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Monitoring session not found.")

    if session.status != "active":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Session is not currently active.")

    now = datetime.now(timezone.utc)
    for ev in events:
        b_ev = BehaviorEvent(
            monitoring_session_id=session.id,
            device_id=session.device_id,
            package_name=ev.package_name,
            event_type=ev.event_type,
            severity=ev.severity,
            details=ev.details,
            timestamp=ev.timestamp or now
        )
        db.add(b_ev)

        # Early threat alert trigger:
        # If any high/critical threat event observed, immediately raise alert
        if ev.severity in ("critical", "high"):
            session.early_threat_detected = True
            alert = Alert(
                user_id=current_user.id,
                device_id=session.device_id,
                monitoring_session_id=session.id,
                title=f"Live Threat Alert: {ev.event_type} in {ev.package_name}",
                severity=ev.severity,
                affected_application=ev.package_name,
                evidence_details=ev.details,
                recommended_action="Inspect network traffic or isolate application immediately."
            )
            db.add(alert)

    session.total_events_captured += len(events)
    session.last_event_observed_at = now
    await db.commit()

    return {"status": "ok", "ingested_events": len(events), "early_threat_detected": session.early_threat_detected}
