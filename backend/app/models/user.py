import uuid
from typing import Optional, List
from sqlalchemy import String, Boolean, DateTime, ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base, CompatibleUUID, utc_now

class Organization(Base):
    __tablename__ = "organizations"

    id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    slug: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    plan_tier: Mapped[str] = mapped_column(String(50), default="consumer")  # consumer, enterprise_pro, enterprise_custom
    max_devices: Mapped[int] = mapped_column(Integer, default=5)
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    users: Mapped[List["User"]] = relationship("User", back_populates="organization")
    devices: Mapped[List["Device"]] = relationship("Device", back_populates="organization")

class User(Base):
    __tablename__ = "users"

    id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, primary_key=True, default=uuid.uuid4)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    full_name: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(50), default="consumer")  # consumer, enterprise_admin, security_analyst, platform_admin
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    organization_id: Mapped[Optional[uuid.UUID]] = mapped_column(CompatibleUUID, ForeignKey("organizations.id"), nullable=True)
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    organization: Mapped[Optional[Organization]] = relationship("Organization", back_populates="users")
    devices: Mapped[List["Device"]] = relationship("Device", back_populates="user")
    scan_jobs: Mapped[List["ScanJob"]] = relationship("ScanJob", back_populates="user")
    monitoring_sessions: Mapped[List["MonitoringSession"]] = relationship("MonitoringSession", back_populates="user")
    reports: Mapped[List["Report"]] = relationship("Report", back_populates="user")
    alerts: Mapped[List["Alert"]] = relationship("Alert", back_populates="user")
