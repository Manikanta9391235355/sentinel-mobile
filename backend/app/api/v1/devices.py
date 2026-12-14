from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime, timezone
from typing import List, Optional
from pydantic import BaseModel, ConfigDict
import uuid

from app.db.session import get_db
from app.models.user import User
from app.models.device import Device
from app.api.v1.deps import get_current_user

router = APIRouter(prefix="/devices", tags=["Devices"])

class DeviceRegisterRequest(BaseModel):
    device_identifier: str
    platform: str  # android, ios
    model: str
    os_version: str
    security_patch_level: Optional[str] = None
    is_rooted_or_jailbroken: bool = False

class DeviceResponse(BaseModel):
    id: uuid.UUID
    device_identifier: str
    platform: str
    model: str
    os_version: str
    security_patch_level: Optional[str] = None
    is_rooted_or_jailbroken: bool
    overall_security_status: str
    last_heartbeat_at: datetime
    model_config = ConfigDict(from_attributes=True)

@router.post("/register", response_model=DeviceResponse)
async def register_device(
    req: DeviceRegisterRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Device).where(Device.device_identifier == req.device_identifier)
    res = await db.execute(stmt)
    existing_device = res.scalar_one_or_none()

    now = datetime.now(timezone.utc)
    sec_status = "compromised" if req.is_rooted_or_jailbroken else "secure"

    if existing_device:
        existing_device.model = req.model
        existing_device.os_version = req.os_version
        existing_device.security_patch_level = req.security_patch_level
        existing_device.is_rooted_or_jailbroken = req.is_rooted_or_jailbroken
        existing_device.overall_security_status = sec_status
        existing_device.last_heartbeat_at = now
        await db.commit()
        await db.refresh(existing_device)
        return existing_device

    device = Device(
        user_id=current_user.id,
        organization_id=current_user.organization_id,
        device_identifier=req.device_identifier,
        platform=req.platform.lower(),
        model=req.model,
        os_version=req.os_version,
        security_patch_level=req.security_patch_level,
        is_rooted_or_jailbroken=req.is_rooted_or_jailbroken,
        overall_security_status=sec_status,
        last_heartbeat_at=now
    )
    db.add(device)
    await db.commit()
    await db.refresh(device)
    return device

@router.get("", response_model=List[DeviceResponse])
async def list_devices(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Device).where(Device.user_id == current_user.id)
    res = await db.execute(stmt)
    return res.scalars().all()
