from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime
import uuid

class ScanTimelineEvent(BaseModel):
    stage: str
    step_number: int  # 1 to 9
    title: str
    status: str  # pending, in_progress, completed, failed
    details: Optional[str] = None
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class ScanJobCreate(BaseModel):
    app_asset_id: uuid.UUID
    device_id: Optional[uuid.UUID] = None
    scan_type: str = "instant"  # instant, deep_static, dynamic_sandbox

class ScanJobResponse(BaseModel):
    id: uuid.UUID
    app_asset_id: uuid.UUID
    user_id: uuid.UUID
    device_id: Optional[uuid.UUID] = None
    scan_type: str
    status: str
    progress_pct: int
    current_stage: str
    timeline_events: List[Dict[str, Any]] = []
    error_message: Optional[str] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
