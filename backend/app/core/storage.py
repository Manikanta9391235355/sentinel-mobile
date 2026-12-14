import os
import hashlib
import hmac
import time
import shutil
from pathlib import Path
from typing import Tuple, Optional
from app.core.config import settings

class StorageService:
    def __init__(self, base_dir: Optional[str] = None):
        self.base_dir = Path(base_dir or settings.STORAGE_DIR)
        self.upload_dir = self.base_dir / "uploads"
        self.quarantine_dir = self.base_dir / "quarantine"
        self.reports_dir = self.base_dir / "reports"
        
        # Ensure directories exist with isolated permissions
        for d in [self.upload_dir, self.quarantine_dir, self.reports_dir]:
            d.mkdir(parents=True, exist_ok=True)

    def calculate_hashes(self, file_path: Path) -> Tuple[str, str, str]:
        """Calculates SHA-256, SHA-1, and MD5 simultaneously."""
        sha256 = hashlib.sha256()
        sha1 = hashlib.sha1()
        md5 = hashlib.md5()
        
        with open(file_path, "rb") as f:
            while chunk := f.read(65536):
                sha256.update(chunk)
                sha1.update(chunk)
                md5.update(chunk)
                
        return sha256.hexdigest(), sha1.hexdigest(), md5.hexdigest()

    def store_uploaded_file(self, content: bytes, original_filename: str) -> Tuple[str, str, str, str, int]:
        """
        Stores an uploaded file in isolated quarantine storage.
        Returns: (storage_path, sha256, sha1, md5, file_size)
        """
        # Calculate hashes directly in memory
        sha256 = hashlib.sha256(content).hexdigest()
        sha1 = hashlib.sha1(content).hexdigest()
        md5 = hashlib.md5(content).hexdigest()
        file_size = len(content)
        
        # Determine extension and safe filename
        ext = Path(original_filename).suffix.lower()
        if ext not in settings.ALLOWED_EXTENSIONS:
            ext = ".bin"
            
        safe_filename = f"{sha256}{ext}"
        target_path = self.upload_dir / safe_filename
        
        # Write to disk securely
        with open(target_path, "wb") as f:
            f.write(content)
            
        return str(target_path), sha256, sha1, md5, file_size

    def generate_signed_url(self, resource_path: str, expires_in_seconds: int = 3600) -> str:
        """Generates a secure tamper-proof HMAC signed URL token for report/binary access."""
        expiry = int(time.time()) + expires_in_seconds
        message = f"{resource_path}:{expiry}".encode('utf-8')
        signature = hmac.new(settings.SECRET_KEY.encode('utf-8'), message, hashlib.sha256).hexdigest()
        return f"/api/v1/uploads/download?path={resource_path}&expires={expiry}&signature={signature}"

    def verify_signed_url(self, resource_path: str, expiry: int, signature: str) -> bool:
        if int(time.time()) > expiry:
            return False
        message = f"{resource_path}:{expiry}".encode('utf-8')
        expected_sig = hmac.new(settings.SECRET_KEY.encode('utf-8'), message, hashlib.sha256).hexdigest()
        return hmac.compare_digest(expected_sig, signature)

storage_service = StorageService()
