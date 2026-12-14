import uuid
from typing import Optional, List
from sqlalchemy import String, Boolean, DateTime, ForeignKey, Index
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base, CompatibleUUID, CompatibleJSON, utc_now

class Device(Base):
    __tablename__ = "devices"

    id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, ForeignKey("users.id"), index=True, nullable=False)
    organization_id: Mapped[Optional[uuid.UUID]] = mapped_column(CompatibleUUID, ForeignKey("organizations.id"), nullable=True)
    device_identifier: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    platform: Mapped[str] = mapped_column(String(50), nullable=False)  # "android", "ios"
    model: Mapped[str] = mapped_column(String(255), default="Unknown Device")
    os_version: Mapped[str] = mapped_column(String(50), default="14.0")
    security_patch_level: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    is_rooted_or_jailbroken: Mapped[bool] = mapped_column(Boolean, default=False)
    overall_security_status: Mapped[str] = mapped_column(String(50), default="secure")  # secure, warning, compromised
    device_metadata: Mapped[Optional[dict]] = mapped_column(CompatibleJSON, default=dict)
    last_heartbeat_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now)
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    user: Mapped["User"] = relationship("User", back_populates="devices")
    organization: Mapped[Optional["Organization"]] = relationship("Organization", back_populates="devices")
    scan_jobs: Mapped[List["ScanJob"]] = relationship("ScanJob", back_populates="device")
    monitoring_sessions: Mapped[List["MonitoringSession"]] = relationship("MonitoringSession", back_populates="device")
    alerts: Mapped[List["Alert"]] = relationship("Alert", back_populates="device")
