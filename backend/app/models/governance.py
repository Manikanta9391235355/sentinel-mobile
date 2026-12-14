import uuid
from typing import Optional
from sqlalchemy import String, DateTime, ForeignKey, Text, Index
from sqlalchemy.orm import Mapped, mapped_column
from app.db.base import Base, CompatibleUUID, CompatibleJSON, utc_now

class ConsentRecord(Base):
    __tablename__ = "consent_records"

    id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, ForeignKey("users.id"), index=True, nullable=False)
    device_id: Mapped[Optional[uuid.UUID]] = mapped_column(CompatibleUUID, ForeignKey("devices.id"), nullable=True)
    consent_type: Mapped[str] = mapped_column(String(100), nullable=False)  # vpn_monitoring, telemetry_upload, data_retention, ai_analysis
    status: Mapped[str] = mapped_column(String(50), default="granted")  # granted, revoked
    scope_description: Mapped[str] = mapped_column(Text, nullable=False)
    ip_address: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    granted_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now)
    revoked_at: Mapped[Optional[DateTime]] = mapped_column(DateTime(timezone=True), nullable=True)

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, primary_key=True, default=uuid.uuid4)
    user_id: Mapped[Optional[uuid.UUID]] = mapped_column(CompatibleUUID, ForeignKey("users.id"), nullable=True)
    action: Mapped[str] = mapped_column(String(100), index=True, nullable=False)  # login, upload_app, start_scan, start_monitoring, export_data, delete_account
    resource_type: Mapped[str] = mapped_column(String(100), nullable=False)
    resource_id: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    details: Mapped[dict] = mapped_column(CompatibleJSON, default=dict)
    ip_address: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now, index=True)

Index("idx_audit_logs_action_time", AuditLog.action, AuditLog.created_at)
