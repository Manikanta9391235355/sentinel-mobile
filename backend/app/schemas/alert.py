from pydantic import BaseModel, ConfigDict
from typing import Optional, Dict, Any
from datetime import datetime
import uuid

class AlertResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    device_id: Optional[uuid.UUID] = None
    app_asset_id: Optional[uuid.UUID] = None
    monitoring_session_id: Optional[uuid.UUID] = None
    title: str
    severity: str  # critical, high, medium, info
    affected_application: str
    evidence_details: Dict[str, Any] = {}
    recommended_action: str
    is_read: bool
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class AlertUpdate(BaseModel):
    is_read: bool
