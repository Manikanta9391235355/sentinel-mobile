import uuid
from typing import Optional, List
from sqlalchemy import String, Integer, DateTime, ForeignKey, Text, Index
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base, CompatibleUUID, CompatibleJSON, utc_now

class ScanJob(Base):
    __tablename__ = "scan_jobs"

    id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, primary_key=True, default=uuid.uuid4)
    app_asset_id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, ForeignKey("app_assets.id"), index=True, nullable=False)
    user_id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, ForeignKey("users.id"), index=True, nullable=False)
    device_id: Mapped[Optional[uuid.UUID]] = mapped_column(CompatibleUUID, ForeignKey("devices.id"), nullable=True)
    scan_type: Mapped[str] = mapped_column(String(50), default="instant")  # instant, deep_static, dynamic_sandbox
    status: Mapped[str] = mapped_column(String(50), default="pending")  # pending, in_progress, completed, failed
    progress_pct: Mapped[int] = mapped_column(Integer, default=0)
    current_stage: Mapped[str] = mapped_column(String(100), default="validation")
    # Live 9-step analysis timeline:
    # 1. file_validation 2. hash_calculation 3. static_analysis 4. permission_analysis
    # 5. network_intelligence 6. dynamic_analysis 7. behaviour_correlation 8. risk_assessment 9. report_generation
    timeline_events: Mapped[list] = mapped_column(CompatibleJSON, default=list)
    error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    started_at: Mapped[Optional[DateTime]] = mapped_column(DateTime(timezone=True), nullable=True)
    completed_at: Mapped[Optional[DateTime]] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now)

    app_asset: Mapped["AppAsset"] = relationship("AppAsset", back_populates="scan_jobs")
    user: Mapped["User"] = relationship("User", back_populates="scan_jobs")
    device: Mapped[Optional["Device"]] = relationship("Device", back_populates="scan_jobs")
    findings: Mapped[List["Finding"]] = relationship("Finding", back_populates="scan_job")
    risk_assessment: Mapped[Optional["RiskAssessment"]] = relationship("RiskAssessment", back_populates="scan_job", uselist=False)
    report: Mapped[Optional["Report"]] = relationship("Report", back_populates="scan_job", uselist=False)
    network_observations: Mapped[List["NetworkObservation"]] = relationship("NetworkObservation", back_populates="scan_job")

Index("idx_scan_jobs_user_created", ScanJob.user_id, ScanJob.created_at)
