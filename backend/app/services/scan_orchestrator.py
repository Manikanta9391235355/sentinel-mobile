import logging
from datetime import datetime, timezone
import uuid
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.app_asset import AppAsset
from app.models.scan_job import ScanJob
from app.models.finding import Finding
from app.models.risk import RiskAssessment
from app.models.report import Report
from app.services.static_analysis.pipeline import static_pipeline
from app.services.ml_engine.classifier import ml_classifier
from app.services.risk_engine.scorer import risk_scoring_engine
from app.services.llm_analyst.openrouter_client import llm_analyst
from app.services.reporting.pdf_generator import pdf_generator
from app.core.storage import storage_service
from app.core.telemetry import record_scan_metric, record_finding_metric

logger = logging.getLogger(__name__)

class ScanOrchestrator:
    """
    Coordinates the vertical slice:
    Upload APK/IPA -> Hash -> Decompile & Inspect -> Threat Rules -> ML Classify ->
    5-Dimension Risk Scoring -> LLM Insights -> PDF Generation -> Final Report.
    """

    async def execute_scan(self, db: AsyncSession, scan_job_id: uuid.UUID) -> Report:
        stmt = select(ScanJob).where(ScanJob.id == scan_job_id)
        result = await db.execute(stmt)
        scan_job = result.scalar_one_or_none()
        if not scan_job:
            raise ValueError(f"ScanJob {scan_job_id} not found")

        # Load AppAsset
        asset_stmt = select(AppAsset).where(AppAsset.id == scan_job.app_asset_id)
        asset_res = await db.execute(asset_stmt)
        app_asset = asset_res.scalar_one_or_none()
        if not app_asset:
            raise ValueError(f"AppAsset {scan_job.app_asset_id} not found")

        # 1. Run Static Analysis Pipeline
        findings = await static_pipeline.run_pipeline(
            db=db,
            scan_job_id=scan_job.id,
            app_asset=app_asset,
            file_path=app_asset.storage_path
        )

        telemetry = app_asset.static_metadata or {}

        # 2. ML Engine Classification
        ml_prediction = ml_classifier.predict(telemetry, findings)

        # 3. Multi-Dimensional Risk Scoring
        risk_data = risk_scoring_engine.calculate_risk(findings, telemetry, ml_prediction)

        # Persist RiskAssessment
        risk_assessment = RiskAssessment(
            app_asset_id=app_asset.id,
            scan_job_id=scan_job.id,
            overall_score=risk_data["overall_score"],
            risk_level=risk_data["risk_level"],
            verdict=risk_data["verdict"],
            confidence=risk_data["confidence"],
            dimension_scores=risk_data["dimension_scores"],
            ml_prediction=ml_prediction,
            deduplication_meta=risk_data["deduplication_meta"]
        )
        db.add(risk_assessment)
        await db.commit()

        # Update Timeline Stage 8 (Risk Assessment)
        await static_pipeline._update_timeline(
            db, scan_job, 8,
            f"Overall Risk Score: {risk_data['overall_score']}/100 ({risk_data['risk_level']}) • Verdict: {risk_data['verdict']}"
        )

        # 4. LLM Security Analyst Insights
        llm_insights = await llm_analyst.generate_report_insights(
            app_asset_meta={
                "app_name": app_asset.app_name,
                "package_name": app_asset.package_name,
                "version_name": app_asset.version_name,
                "platform": app_asset.file_type
            },
            findings=[
                {
                    "title": f.title,
                    "severity": f.severity,
                    "category": f.category,
                    "evidence": f.evidence,
                    "remediation": f.remediation
                }
                for f in findings
            ],
            risk_data=risk_data
        )

        # 5. Generate PDF Report
        pdf_filename = f"Sentinel_Report_{app_asset.sha256[:12]}_{scan_job.id}.pdf"
        report_data_for_pdf = {
            "app_asset": {
                "app_name": app_asset.app_name,
                "package_name": app_asset.package_name,
                "version_name": app_asset.version_name,
                "sha256": app_asset.sha256
            },
            "risk_assessment": risk_data,
            "executive_summary": llm_insights.get("summary", ""),
            "findings": [
                {
                    "rule_id": f.rule_id,
                    "title": f.title,
                    "category": f.category,
                    "severity": f.severity,
                    "confidence": f.confidence
                }
                for f in findings
            ],
            "recommendations": llm_insights.get("remediation_roadmap", []),
            "evidence_confidence": "Confirmed High"
        }

        pdf_path = pdf_generator.generate_pdf(report_data_for_pdf, pdf_filename)

        # 6. Persist Report
        confirmed_count = sum(1 for f in findings if f.confidence == "confirmed")
        suspicious_count = sum(1 for f in findings if f.severity in ("high", "medium") and f.confidence != "confirmed")

        report = Report(
            scan_job_id=scan_job.id,
            app_asset_id=app_asset.id,
            user_id=scan_job.user_id,
            title=f"Security Assessment Report — {app_asset.app_name}",
            executive_summary=llm_insights.get("summary", ""),
            confirmed_findings_count=confirmed_count,
            suspicious_findings_count=suspicious_count,
            data_exposure_assessment=f"Evaluated {len(telemetry.get('permissions', []))} permissions ({len(telemetry.get('dangerous_permissions', []))} high privilege).",
            network_analysis_summary=f"Discovered {len(telemetry.get('network_endpoints', []))} remote domains and {len(telemetry.get('hardcoded_ips', []))} hardcoded IPs.",
            recommendations=llm_insights.get("remediation_roadmap", []),
            testing_limitations="Static bytecode & manifest decompression performed in isolated container.",
            evidence_confidence="High",
            pdf_storage_path=pdf_path,
            llm_generated_insights=llm_insights
        )
        db.add(report)

        # Stage 9: Finalize ScanJob
        await static_pipeline._update_timeline(
            db, scan_job, 9,
            "Security report synthesized and PDF document rendered."
        )
        scan_job.status = "completed"
        scan_job.progress_pct = 100
        scan_job.completed_at = datetime.now(timezone.utc)
        await db.commit()

        # Record observability telemetry metrics
        for f in findings:
            record_finding_metric(f.severity)
        duration = (scan_job.completed_at - scan_job.started_at).total_seconds() if scan_job.started_at else 0.5
        record_scan_metric(app_asset.file_type, "completed", duration, len(findings))

        return report

scan_orchestrator = ScanOrchestrator()
