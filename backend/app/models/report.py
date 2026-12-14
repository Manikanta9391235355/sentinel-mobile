import uuid
from typing import Optional
from sqlalchemy import String, Integer, DateTime, ForeignKey, Text, Index
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base, CompatibleUUID, CompatibleJSON, utc_now

class Report(Base):
    __tablename__ = "reports"

    id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, primary_key=True, default=uuid.uuid4)
    scan_job_id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, ForeignKey("scan_jobs.id"), unique=True, index=True, nullable=False)
    app_asset_id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, ForeignKey("app_assets.id"), index=True, nullable=False)
    user_id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, ForeignKey("users.id"), index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    executive_summary: Mapped[str] = mapped_column(Text, nullable=False)
    confirmed_findings_count: Mapped[int] = mapped_column(Integer, default=0)
    suspicious_findings_count: Mapped[int] = mapped_column(Integer, default=0)
    data_exposure_assessment: Mapped[str] = mapped_column(Text, default="")
    network_analysis_summary: Mapped[str] = mapped_column(Text, default="")
    recommendations: Mapped[list] = mapped_column(CompatibleJSON, default=list)
    testing_limitations: Mapped[str] = mapped_column(Text, default="")
    evidence_confidence: Mapped[str] = mapped_column(String(50), default="High")
    pdf_storage_path: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    llm_generated_insights: Mapped[dict] = mapped_column(CompatibleJSON, default=dict)
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now)

    scan_job: Mapped["ScanJob"] = relationship("ScanJob", back_populates="report")
    app_asset: Mapped["AppAsset"] = relationship("AppAsset", back_populates="reports")
    user: Mapped["User"] = relationship("User", back_populates="reports")

Index("idx_reports_user_time", Report.user_id, Report.created_at)
