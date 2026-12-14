import uuid
from typing import Optional, List
from sqlalchemy import String, Integer, Boolean, DateTime, ForeignKey, Index
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base, CompatibleUUID, CompatibleJSON, utc_now

class MonitoringSession(Base):
    __tablename__ = "monitoring_sessions"

    id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, primary_key=True, default=uuid.uuid4)
    device_id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, ForeignKey("devices.id"), index=True, nullable=False)
    user_id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, ForeignKey("users.id"), index=True, nullable=False)
    target_package_name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    session_duration_hours: Mapped[int] = mapped_column(Integer, default=24)  # 24, 48, 72
    status: Mapped[str] = mapped_column(String(50), default="active")  # active, paused, completed, cancelled, expired
    consent_given_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now)
    started_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now)
    expires_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), index=True, nullable=False)
    last_event_observed_at: Mapped[Optional[DateTime]] = mapped_column(DateTime(timezone=True), nullable=True)
    total_events_captured: Mapped[int] = mapped_column(Integer, default=0)
    early_threat_detected: Mapped[bool] = mapped_column(Boolean, default=False)
    session_metadata: Mapped[dict] = mapped_column(CompatibleJSON, default=dict)
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now)

    user: Mapped["User"] = relationship("User", back_populates="monitoring_sessions")
    device: Mapped["Device"] = relationship("Device", back_populates="monitoring_sessions")
    behavior_events: Mapped[List["BehaviorEvent"]] = relationship("BehaviorEvent", back_populates="monitoring_session")
    network_observations: Mapped[List["NetworkObservation"]] = relationship("NetworkObservation", back_populates="monitoring_session")
    findings: Mapped[List["Finding"]] = relationship("Finding", back_populates="monitoring_session")

class BehaviorEvent(Base):
    __tablename__ = "behavior_events"

    id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, primary_key=True, default=uuid.uuid4)
    monitoring_session_id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, ForeignKey("monitoring_sessions.id"), index=True, nullable=False)
    device_id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, ForeignKey("devices.id"), index=True, nullable=False)
    package_name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    event_type: Mapped[str] = mapped_column(String(100), nullable=False)  # dns_query, tcp_connect, background_service_start, etc.
    severity: Mapped[str] = mapped_column(String(50), default="info")  # critical, high, medium, low, info
    details: Mapped[dict] = mapped_column(CompatibleJSON, default=dict)
    timestamp: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now, index=True)

    monitoring_session: Mapped["MonitoringSession"] = relationship("MonitoringSession", back_populates="behavior_events")

Index("idx_behavior_events_session_time", BehaviorEvent.monitoring_session_id, BehaviorEvent.timestamp)
