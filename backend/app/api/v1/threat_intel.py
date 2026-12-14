from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Optional
from app.db.session import get_db
from app.models.user import User
from app.models.finding import ThreatIndicator
from app.schemas.threat_intel import ThreatIndicatorCheck, ThreatIndicatorResponse
from app.api.v1.deps import get_current_user

router = APIRouter(prefix="/threat-intel", tags=["Threat Intelligence"])

@router.post("/lookup", response_model=Optional[ThreatIndicatorResponse])
async def lookup_threat_indicator(
    req: ThreatIndicatorCheck,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(ThreatIndicator).where(
        ThreatIndicator.indicator_type == req.indicator_type.lower(),
        ThreatIndicator.value == req.value.strip().lower()
    )
    res = await db.execute(stmt)
    indicator = res.scalar_one_or_none()
    if not indicator:
        return None
    return indicator
