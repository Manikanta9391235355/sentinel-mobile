from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status, Query
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pathlib import Path
from typing import Optional
import os
import uuid

from app.db.session import get_db
from app.core.config import settings
from app.core.storage import storage_service
from app.models.user import User
from app.models.app_asset import AppAsset
from app.schemas.app_asset import AppAssetResponse
from app.api.v1.deps import get_current_user

router = APIRouter(prefix="/uploads", tags=["Uploads"])

@router.post("/app", response_model=AppAssetResponse)
async def upload_mobile_app(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    original_filename = file.filename or "unknown.apk"
    ext = Path(original_filename).suffix.lower()
    if ext not in settings.ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type '{ext}'. Allowed extensions: {settings.ALLOWED_EXTENSIONS}"
        )

    content = await file.read()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum allowed upload size of {settings.MAX_UPLOAD_SIZE_MB}MB."
        )

    # Store file in isolated quarantine storage
    storage_path, sha256, sha1, md5, file_size = storage_service.store_uploaded_file(content, original_filename)

    # Check if this SHA-256 binary was already registered
    stmt = select(AppAsset).where(AppAsset.sha256 == sha256)
    res = await db.execute(stmt)
    existing_asset = res.scalar_one_or_none()

    if existing_asset:
        return existing_asset

    file_type = "ipa" if ext == ".ipa" else "apk"
    app_asset = AppAsset(
        sha256=sha256,
        sha1=sha1,
        md5=md5,
        file_name=original_filename,
        file_size_bytes=file_size,
        file_type=file_type,
        package_name=f"pending.{sha256[:10]}",
        app_name=Path(original_filename).stem.replace("_", " ").title(),
        storage_path=storage_path
    )
    db.add(app_asset)
    await db.commit()
    await db.refresh(app_asset)

    return app_asset

@router.get("/download")
async def download_file(
    path: str = Query(...),
    expires: Optional[int] = Query(None),
    signature: Optional[str] = Query(None),
    current_user: Optional[User] = Depends(get_current_user)
):
    # Verify HMAC signature if provided, or rely on authenticated bearer token
    if expires and signature:
        if not storage_service.verify_signed_url(path, expires, signature):
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Invalid or expired download link.")
    elif not current_user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required.")

    if not os.path.exists(path):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="File not found.")

    return FileResponse(path, filename=Path(path).name)
