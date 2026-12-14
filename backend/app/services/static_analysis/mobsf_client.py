import httpx
import logging
from typing import Optional, Dict, Any
from app.core.config import settings

logger = logging.getLogger(__name__)

class MobSFClient:
    def __init__(self, base_url: Optional[str] = None, api_key: Optional[str] = None):
        self.base_url = (base_url or settings.MOBSF_API_URL).rstrip("/")
        self.api_key = api_key or settings.MOBSF_API_KEY
        self.headers = {"Authorization": self.api_key}

    async def is_available(self) -> bool:
        if not settings.MOBSF_ENABLED:
            return False
        try:
            async with httpx.AsyncClient(timeout=3.0) as client:
                res = await client.get(f"{self.base_url}/api/v1/scans", headers=self.headers)
                return res.status_code in (200, 401)  # 200 or auth required means host is reachable
        except Exception as e:
            logger.debug(f"MobSF service not reachable: {e}")
            return False

    async def upload_file(self, file_path: str, file_name: str) -> Optional[Dict[str, Any]]:
        """Uploads APK or IPA to MobSF API."""
        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                with open(file_path, "rb") as f:
                    files = {"file": (file_name, f, "application/octet-stream")}
                    res = await client.post(
                        f"{self.base_url}/api/v1/upload",
                        files=files,
                        headers=self.headers
                    )
                if res.status_code == 200:
                    return res.json()
                logger.warning(f"MobSF upload returned status {res.status_code}: {res.text}")
                return None
        except Exception as e:
            logger.warning(f"Failed to upload to MobSF: {e}")
            return None

    async def scan_file(self, scan_hash: str) -> Optional[Dict[str, Any]]:
        """Triggers scan for uploaded hash."""
        try:
            async with httpx.AsyncClient(timeout=120.0) as client:
                res = await client.post(
                    f"{self.base_url}/api/v1/scan",
                    data={"hash": scan_hash},
                    headers=self.headers
                )
                if res.status_code == 200:
                    return res.json()
                return None
        except Exception as e:
            logger.warning(f"Failed to scan on MobSF: {e}")
            return None

    async def get_report_json(self, scan_hash: str) -> Optional[Dict[str, Any]]:
        """Retrieves structured JSON report."""
        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                res = await client.post(
                    f"{self.base_url}/api/v1/report_json",
                    data={"hash": scan_hash},
                    headers=self.headers
                )
                if res.status_code == 200:
                    return res.json()
                return None
        except Exception as e:
            logger.warning(f"Failed to fetch MobSF report: {e}")
            return None

mobsf_client = MobSFClient()
