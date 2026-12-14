import uuid
from typing import Optional
from sqlalchemy import String, Integer, DateTime, ForeignKey, Text, Index
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base, CompatibleUUID, CompatibleJSON, utc_now

class Finding(Base):
    __tablename__ = "findings"

    id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, primary_key=True, default=uuid.uuid4)
    app_asset_id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, ForeignKey("app_assets.id"), index=True, nullable=False)
    scan_job_id: Mapped[Optional[uuid.UUID]] = mapped_column(CompatibleUUID, ForeignKey("scan_jobs.id"), nullable=True)
    monitoring_session_id: Mapped[Optional[uuid.UUID]] = mapped_column(CompatibleUUID, ForeignKey("monitoring_sessions.id"), nullable=True)
    rule_id: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=False)  # permissions, network, crypto, code_loading, c2, etc.
    severity: Mapped[str] = mapped_column(String(50), index=True, nullable=False)  # critical, high, medium, low, info
    confidence: Mapped[str] = mapped_column(String(50), default="high")  # confirmed, high, medium, low
    description: Mapped[str] = mapped_column(Text, nullable=False)
    evidence: Mapped[dict] = mapped_column(CompatibleJSON, default=dict)
    remediation: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now)

    app_asset: Mapped["AppAsset"] = relationship("AppAsset", back_populates="findings")
    scan_job: Mapped[Optional["ScanJob"]] = relationship("ScanJob", back_populates="findings")
    monitoring_session: Mapped[Optional["MonitoringSession"]] = relationship("MonitoringSession", back_populates="findings")

class ThreatIndicator(Base):
    __tablename__ = "threat_indicators"

    id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, primary_key=True, default=uuid.uuid4)
    indicator_type: Mapped[str] = mapped_column(String(50), index=True, nullable=False)  # sha256, domain, ip, yara_rule, url
    value: Mapped[str] = mapped_column(String(512), unique=True, index=True, nullable=False)
    threat_name: Mapped[str] = mapped_column(String(255), nullable=False)
    threat_actor_or_family: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    severity: Mapped[str] = mapped_column(String(50), default="high")
    confidence: Mapped[int] = mapped_column(Integer, default=90)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    source: Mapped[str] = mapped_column(String(100), default="Sentinel Threat Intelligence")
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now)

Index("idx_findings_severity_category", Finding.severity, Finding.category)
