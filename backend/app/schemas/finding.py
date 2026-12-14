from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime
import uuid

class FindingResponse(BaseModel):
    id: uuid.UUID
    app_asset_id: uuid.UUID
    scan_job_id: Optional[uuid.UUID] = None
    rule_id: str
    title: str
    category: str
    severity: str
    confidence: str
    description: str
    evidence: Dict[str, Any] = {}
    remediation: Optional[str] = None
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
