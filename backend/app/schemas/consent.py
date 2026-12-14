from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime
import uuid

class ConsentRecordCreate(BaseModel):
    consent_type: str  # vpn_monitoring, telemetry_upload, data_retention, ai_analysis
    status: str = "granted"
    scope_description: str
    device_id: Optional[uuid.UUID] = None

class ConsentRecordResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    device_id: Optional[uuid.UUID] = None
    consent_type: str
    status: str
    scope_description: str
    granted_at: datetime
    revoked_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)

class DataExportResponse(BaseModel):
    user_id: uuid.UUID
    email: str
    exported_at: datetime
    consent_history: List[Dict[str, Any]]
    scans_summary: List[Dict[str, Any]]
    monitoring_sessions_summary: List[Dict[str, Any]]
