from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from pathlib import Path
import os
import uuid

from app.db.session import get_db
from app.models.user import User
from app.models.report import Report
from app.models.finding import Finding
from app.models.risk import RiskAssessment
from app.schemas.report import SecurityReportResponse, RiskAssessmentResponse
from app.schemas.finding import FindingResponse
from app.api.v1.deps import get_current_user

router = APIRouter(prefix="/reports", tags=["Reports"])

@router.get("", response_model=List[SecurityReportResponse])
async def list_reports(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Report).where(Report.user_id == current_user.id).order_by(Report.created_at.desc())
    res = await db.execute(stmt)
    reports = res.scalars().all()

    output = []
    for r in reports:
        # Load risk assessment
        ra_stmt = select(RiskAssessment).where(RiskAssessment.scan_job_id == r.scan_job_id)
        ra_res = await db.execute(ra_stmt)
        risk = ra_res.scalar_one_or_none()

        # Load findings
        f_stmt = select(Finding).where(Finding.scan_job_id == r.scan_job_id)
        f_res = await db.execute(f_stmt)
        findings = f_res.scalars().all()

        output.append(SecurityReportResponse(
            id=r.id,
            scan_job_id=r.scan_job_id,
            app_asset_id=r.app_asset_id,
            user_id=r.user_id,
            title=r.title,
            executive_summary=r.executive_summary,
            risk_assessment=risk,
            confirmed_findings_count=r.confirmed_findings_count,
            suspicious_findings_count=r.suspicious_findings_count,
            data_exposure_assessment=r.data_exposure_assessment,
            network_analysis_summary=r.network_analysis_summary,
            recommendations=r.recommendations or [],
            testing_limitations=r.testing_limitations,
            evidence_confidence=r.evidence_confidence,
            pdf_download_url=f"/api/v1/reports/{r.id}/pdf",
            findings=[FindingResponse.model_validate(f) for f in findings],
            llm_generated_insights=r.llm_generated_insights or {},
            created_at=r.created_at
        ))
    return output

@router.get("/{report_id}", response_model=SecurityReportResponse)
async def get_report_by_id(
    report_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Report).where(Report.id == report_id, Report.user_id == current_user.id)
    res = await db.execute(stmt)
    r = res.scalar_one_or_none()
    if not r:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not found.")

    ra_stmt = select(RiskAssessment).where(RiskAssessment.scan_job_id == r.scan_job_id)
    ra_res = await db.execute(ra_stmt)
    risk = ra_res.scalar_one_or_none()

    f_stmt = select(Finding).where(Finding.scan_job_id == r.scan_job_id)
    f_res = await db.execute(f_stmt)
    findings = f_res.scalars().all()

    return SecurityReportResponse(
        id=r.id,
        scan_job_id=r.scan_job_id,
        app_asset_id=r.app_asset_id,
        user_id=r.user_id,
        title=r.title,
        executive_summary=r.executive_summary,
        risk_assessment=risk,
        confirmed_findings_count=r.confirmed_findings_count,
        suspicious_findings_count=r.suspicious_findings_count,
        data_exposure_assessment=r.data_exposure_assessment,
        network_analysis_summary=r.network_analysis_summary,
        recommendations=r.recommendations or [],
        testing_limitations=r.testing_limitations,
        evidence_confidence=r.evidence_confidence,
        pdf_download_url=f"/api/v1/reports/{r.id}/pdf",
        findings=[FindingResponse.model_validate(f) for f in findings],
        llm_generated_insights=r.llm_generated_insights or {},
        created_at=r.created_at
    )

@router.get("/{report_id}/pdf")
async def download_report_pdf(
    report_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Report).where(Report.id == report_id, Report.user_id == current_user.id)
    res = await db.execute(stmt)
    r = res.scalar_one_or_none()
    if not r or not r.pdf_storage_path or not os.path.exists(r.pdf_storage_path):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report PDF not available.")

    filename = Path(r.pdf_storage_path).name
    return FileResponse(
        r.pdf_storage_path,
        media_type="application/pdf",
        filename=filename
    )
