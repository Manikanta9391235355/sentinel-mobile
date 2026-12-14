import uuid
from typing import Optional
from sqlalchemy import String, Integer, BigInteger, Boolean, DateTime, ForeignKey, Index
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base, CompatibleUUID, CompatibleJSON, utc_now

class NetworkObservation(Base):
    __tablename__ = "network_observations"

    id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, primary_key=True, default=uuid.uuid4)
    scan_job_id: Mapped[Optional[uuid.UUID]] = mapped_column(CompatibleUUID, ForeignKey("scan_jobs.id"), nullable=True)
    monitoring_session_id: Mapped[Optional[uuid.UUID]] = mapped_column(CompatibleUUID, ForeignKey("monitoring_sessions.id"), nullable=True)
    app_asset_id: Mapped[Optional[uuid.UUID]] = mapped_column(CompatibleUUID, ForeignKey("app_assets.id"), nullable=True)
    destination_ip: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    destination_domain: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    port: Mapped[int] = mapped_column(Integer, default=443)
    protocol: Mapped[str] = mapped_column(String(20), default="HTTPS")  # TCP, UDP, DNS, HTTPS, HTTP
    traffic_bytes_sent: Mapped[int] = mapped_column(BigInteger, default=0)
    traffic_bytes_received: Mapped[int] = mapped_column(BigInteger, default=0)
    threat_reputation: Mapped[str] = mapped_column(String(50), default="unknown")  # benign, suspicious, malicious, unknown
    geo_country: Mapped[Optional[str]] = mapped_column(String(10), nullable=True)
    asn: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    is_c2_indicator: Mapped[bool] = mapped_column(Boolean, default=False)
    evidence: Mapped[dict] = mapped_column(CompatibleJSON, default=dict)
    observed_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now, index=True)

    scan_job: Mapped[Optional["ScanJob"]] = relationship("ScanJob", back_populates="network_observations")
    monitoring_session: Mapped[Optional["MonitoringSession"]] = relationship("MonitoringSession", back_populates="network_observations")

Index("idx_network_obs_domain_time", NetworkObservation.destination_domain, NetworkObservation.observed_at)
