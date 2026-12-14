import uuid
from typing import Optional, List
from sqlalchemy import String, BigInteger, DateTime, Index
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base, CompatibleUUID, CompatibleJSON, utc_now

class AppAsset(Base):
    __tablename__ = "app_assets"

    id: Mapped[uuid.UUID] = mapped_column(CompatibleUUID, primary_key=True, default=uuid.uuid4)
    sha256: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    sha1: Mapped[str] = mapped_column(String(40), nullable=False)
    md5: Mapped[str] = mapped_column(String(32), nullable=False)
    file_name: Mapped[str] = mapped_column(String(255), nullable=False)
    file_size_bytes: Mapped[int] = mapped_column(BigInteger, nullable=False)
    file_type: Mapped[str] = mapped_column(String(20), nullable=False)  # "apk", "ipa"
    package_name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)  # bundle_id for iOS
    app_name: Mapped[str] = mapped_column(String(255), default="Unknown Application")
    version_name: Mapped[str] = mapped_column(String(100), default="1.0.0")
    version_code: Mapped[str] = mapped_column(String(100), default="1")
    min_sdk: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    target_sdk: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    storage_path: Mapped[str] = mapped_column(String(512), nullable=False)
    certificate_info: Mapped[dict] = mapped_column(CompatibleJSON, default=dict)
    static_metadata: Mapped[dict] = mapped_column(CompatibleJSON, default=dict)
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), default=utc_now)

    scan_jobs: Mapped[List["ScanJob"]] = relationship("ScanJob", back_populates="app_asset")
    findings: Mapped[List["Finding"]] = relationship("Finding", back_populates="app_asset")
    risk_assessments: Mapped[List["RiskAssessment"]] = relationship("RiskAssessment", back_populates="app_asset")
    reports: Mapped[List["Report"]] = relationship("Report", back_populates="app_asset")

Index("idx_app_assets_sha256_package", AppAsset.sha256, AppAsset.package_name)
