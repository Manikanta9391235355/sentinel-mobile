from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime
import uuid
from app.schemas.finding import FindingResponse

class RiskScoreDimension(BaseModel):
    dimension: str
    weight: float
    score: float
    weighted_score: float
    rationale: str

class RiskAssessmentResponse(BaseModel):
    id: uuid.UUID
    app_asset_id: uuid.UUID
    scan_job_id: Optional[uuid.UUID] = None
    overall_score: float
    risk_level: str  # Low, Guarded, Moderate, High, Critical
    verdict: str  # CLEAN, SUSPICIOUS, MALICIOUS, INCONCLUSIVE
    confidence: float
    dimension_scores: Dict[str, Any]
    ml_prediction: Dict[str, Any]
    deduplication_meta: Dict[str, Any]
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)

class SecurityReportResponse(BaseModel):
    id: uuid.UUID
    scan_job_id: uuid.UUID
    app_asset_id: uuid.UUID
    user_id: uuid.UUID
    title: str
    executive_summary: str
    risk_assessment: Optional[RiskAssessmentResponse] = None
    confirmed_findings_count: int
    suspicious_findings_count: int
    data_exposure_assessment: str
    network_analysis_summary: str
    recommendations: List[str] = []
    testing_limitations: str
    evidence_confidence: str
    pdf_download_url: Optional[str] = None
    findings: List[FindingResponse] = []
    llm_generated_insights: Dict[str, Any] = {}
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
