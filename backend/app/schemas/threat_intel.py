from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime
import uuid

class ThreatIndicatorCheck(BaseModel):
    indicator_type: str  # sha256, domain, ip
    value: str

class ThreatIndicatorResponse(BaseModel):
    id: uuid.UUID
    indicator_type: str
    value: str
    threat_name: str
    threat_actor_or_family: Optional[str] = None
    severity: str
    confidence: int
    description: Optional[str] = None
    source: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
