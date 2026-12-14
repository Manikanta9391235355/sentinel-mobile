from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime
import uuid

class AppAssetResponse(BaseModel):
    id: uuid.UUID
    sha256: str
    sha1: str
    md5: str
    file_name: str
    file_size_bytes: int
    file_type: str
    package_name: str
    app_name: str
    version_name: str
    version_code: str
    min_sdk: Optional[str] = None
    target_sdk: Optional[str] = None
    certificate_info: Dict[str, Any] = {}
    static_metadata: Dict[str, Any] = {}
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class AppInventoryItem(BaseModel):
    package_name: str
    app_name: str
    version_name: str
    version_code: str
    is_system_app: bool = False
    sha256: Optional[str] = None
    target_sdk: Optional[str] = None
    requested_permissions: List[str] = []
