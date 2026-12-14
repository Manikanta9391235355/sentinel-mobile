import uuid
from typing import Optional
from sqlalchemy import String, Boolean, DateTime, ForeignKey, Index
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base, CompatibleUUID, CompatibleJSON, utc_now

class Alert(Base):
    __tablename__ = "alerts"

    id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, ForeignKey("users.id"), index=True, nullable=False)
    device_id: Mapped[Optional[uuid.UUID]] = mapped_column(CompatibleUUID, ForeignKey("devices.id"), nullable=True)
    app_asset_id: Mapped[Optional[uuid.UUID]] = mapped_column(CompatibleUUID, ForeignKey("app_assets.id"), nullable=True)
    monitoring_session_id: Mapped[Optional[uuid.UUID]] = mapped_column(CompatibleUUID, ForeignKey("monitoring_sessions.id"), nullable=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    severity: Mapped[str] = mapped_column(String(50), index=True, nullable=False)  # critical, high, medium, info
    affected_application: Mapped[str] = mapped_column(String(255), nullable=False)
    evidence_details: Mapped[dict] = mapped_column(CompatibleJSON, default=dict)
    recommended_action: Mapped[str] = mapped_column(String(512), default="")
    is_read: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now, index=True)

    user: Mapped["User"] = relationship("User", back_populates="alerts")
    device: Mapped[Optional["Device"]] = relationship("Device", back_populates="alerts")

Index("idx_alerts_severity_time", Alert.severity, Alert.created_at)
