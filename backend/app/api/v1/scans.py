from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
import uuid

from app.db.session import get_db, AsyncSessionLocal
from app.models.user import User
from app.models.app_asset import AppAsset
from app.models.scan_job import ScanJob
from app.models.finding import Finding
from app.schemas.scan import ScanJobCreate, ScanJobResponse
from app.schemas.finding import FindingResponse
from app.services.scan_orchestrator import scan_orchestrator
from app.api.v1.deps import get_current_user

router = APIRouter(prefix="/scans", tags=["Scans"])

async def _run_scan_task(scan_job_id: uuid.UUID):
    async with AsyncSessionLocal() as session:
        try:
            await scan_orchestrator.execute_scan(session, scan_job_id)
        except Exception as e:
            # Error is handled within orchestrator
            pass

@router.post("", response_model=ScanJobResponse)
async def create_scan_job(
    req: ScanJobCreate,
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Verify app_asset exists
    stmt = select(AppAsset).where(AppAsset.id == req.app_asset_id)
    res = await db.execute(stmt)
    app_asset = res.scalar_one_or_none()
    if not app_asset:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="App asset not found.")

    scan_job = ScanJob(
        app_asset_id=req.app_asset_id,
        user_id=current_user.id,
        device_id=req.device_id,
        scan_type=req.scan_type,
        status="pending",
        progress_pct=5,
        current_stage="validation"
    )
    db.add(scan_job)
    await db.commit()
    await db.refresh(scan_job)

    # Trigger scan execution immediately
    # For instant scans, run synchronous or background task
    if req.scan_type == "instant":
        # Execute right now so immediate results are ready for mobile client
        await scan_orchestrator.execute_scan(db, scan_job.id)
        await db.refresh(scan_job)
    else:
        background_tasks.add_task(_run_scan_task, scan_job.id)

    return scan_job

@router.get("", response_model=List[ScanJobResponse])
async def list_user_scans(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(ScanJob).where(ScanJob.user_id == current_user.id).order_by(ScanJob.created_at.desc())
    res = await db.execute(stmt)
    return res.scalars().all()

@router.get("/{scan_id}", response_model=ScanJobResponse)
async def get_scan_details(
    scan_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(ScanJob).where(ScanJob.id == scan_id, ScanJob.user_id == current_user.id)
    res = await db.execute(stmt)
    scan_job = res.scalar_one_or_none()
    if not scan_job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Scan job not found.")
    return scan_job

@router.get("/{scan_id}/findings", response_model=List[FindingResponse])
async def get_scan_findings(
    scan_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Finding).where(Finding.scan_job_id == scan_id).order_by(Finding.severity.desc())
    res = await db.execute(stmt)
    return res.scalars().all()
