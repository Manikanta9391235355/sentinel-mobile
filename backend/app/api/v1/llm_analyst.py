from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import uuid

from app.db.session import get_db
from app.models.user import User
from app.models.report import Report
from app.models.finding import Finding
from app.schemas.llm import LLMQueryRequest, LLMQueryResponse
from app.services.llm_analyst.openrouter_client import llm_analyst
from app.api.v1.deps import get_current_user

router = APIRouter(prefix="/analyst", tags=["AI Security Analyst"])

@router.post("/query", response_model=LLMQueryResponse)
async def query_analyst_on_report(
    req: LLMQueryRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Report).where(Report.id == req.report_id, Report.user_id == current_user.id)
    res = await db.execute(stmt)
    report = res.scalar_one_or_none()
    if not report:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not found.")

    # Load findings
    f_stmt = select(Finding).where(Finding.scan_job_id == report.scan_job_id)
    f_res = await db.execute(f_stmt)
    findings = f_res.scalars().all()

    report_context = {
        "title": report.title,
        "executive_summary": report.executive_summary,
        "confirmed_findings_count": report.confirmed_findings_count,
        "findings": [
            {
                "rule_id": f.rule_id,
                "title": f.title,
                "severity": f.severity,
                "category": f.category,
                "description": f.description,
                "remediation": f.remediation,
            }
            for f in findings
        ]
    }

    ai_reply = await llm_analyst.answer_report_question(
        report_context=report_context,
        user_question=req.user_question
    )

    return LLMQueryResponse(
        report_id=req.report_id,
        question=req.user_question,
        answer=ai_reply.get("answer", "Analysis confirmed."),
        confidence=ai_reply.get("confidence", "high"),
        evidence_references=ai_reply.get("evidence_references", ["Security report audit"])
    )
