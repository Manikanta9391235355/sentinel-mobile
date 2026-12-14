import uuid
from typing import Optional
from sqlalchemy import String, Float, Boolean, DateTime, ForeignKey, Index
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base, CompatibleUUID, CompatibleJSON, utc_now

class RiskAssessment(Base):
    __tablename__ = "risk_assessments"

    id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, primary_key=True, default=uuid.uuid4)
    app_asset_id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, ForeignKey("app_assets.id"), index=True, nullable=False)
    scan_job_id: Mapped[Optional[uuid.UUID]] = mapped_column(CompatibleUUID, ForeignKey("scan_jobs.id"), nullable=True)
    monitoring_session_id: Mapped[Optional[uuid.UUID]] = mapped_column(CompatibleUUID, ForeignKey("monitoring_sessions.id"), nullable=True)
    overall_score: Mapped[float] = mapped_column(Float, default=0.0)  # 0.0 to 100.0
    risk_level: Mapped[str] = mapped_column(String(50), default="Low")  # Low, Guarded, Moderate, High, Critical
    verdict: Mapped[str] = mapped_column(String(50), default="INCONCLUSIVE")  # CLEAN, SUSPICIOUS, MALICIOUS, INCONCLUSIVE
    confidence: Mapped[float] = mapped_column(Float, default=0.5)  # 0.0 to 1.0
    # 5 Risk Dimensions:
    # static (20%), runtime (25%), network (20%), data_exposure (25%), reputation (10%)
    dimension_scores: Mapped[dict] = mapped_column(CompatibleJSON, default=dict)
    ml_prediction: Mapped[dict] = mapped_column(CompatibleJSON, default=dict)
    deduplication_meta: Mapped[dict] = mapped_column(CompatibleJSON, default=dict)
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now)

    app_asset: Mapped["AppAsset"] = relationship("AppAsset", back_populates="risk_assessments")
    scan_job: Mapped[Optional["ScanJob"]] = relationship("ScanJob", back_populates="risk_assessment")

class ModelVersion(Base):
    __tablename__ = "model_versions"

    id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, primary_key=True, default=uuid.uuid4)
    model_name: Mapped[str] = mapped_column(String(100), nullable=False)
    version: Mapped[str] = mapped_column(String(50), nullable=False)
    algorithm: Mapped[str] = mapped_column(String(100), default="LightGBM/XGBoost/RandomForest")
    features_list: Mapped[list] = mapped_column(CompatibleJSON, default=list)
    hyperparameters: Mapped[dict] = mapped_column(CompatibleJSON, default=dict)
    training_metrics: Mapped[dict] = mapped_column(CompatibleJSON, default=dict)  # precision, recall, f1, auc
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now)
