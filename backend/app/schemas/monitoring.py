from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime
import uuid

class MonitoringSessionCreate(BaseModel):
    device_id: uuid.UUID
    target_package_name: str
    session_duration_hours: int = Field(24, description="24, 48, or 72 hours")
    consent_acknowledged: bool = True

class MonitoringSessionResponse(BaseModel):
    id: uuid.UUID
    device_id: uuid.UUID
    user_id: uuid.UUID
    target_package_name: str
    session_duration_hours: int
    status: str
    consent_given_at: datetime
    started_at: datetime
    expires_at: datetime
    last_event_observed_at: Optional[datetime] = None
    total_events_captured: int
    early_threat_detected: bool
    session_metadata: Dict[str, Any] = {}
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class BehaviorEventCreate(BaseModel):
    monitoring_session_id: uuid.UUID
    device_id: uuid.UUID
    package_name: str
    event_type: str
    severity: str = "info"
    details: Dict[str, Any] = {}
    timestamp: Optional[datetime] = None

class BehaviorEventResponse(BaseModel):
    id: uuid.UUID
    monitoring_session_id: uuid.UUID
    device_id: uuid.UUID
    package_name: str
    event_type: str
    severity: str
    details: Dict[str, Any]
    timestamp: datetime
    model_config = ConfigDict(from_attributes=True)
