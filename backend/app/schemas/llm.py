from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
import uuid

class LLMExecutiveSummary(BaseModel):
    summary: str
    key_risks: List[str]
    critical_concerns: List[str]
    positive_indicators: List[str]
    remediation_roadmap: List[str]

class LLMQueryRequest(BaseModel):
    report_id: uuid.UUID
    user_question: str

class LLMQueryResponse(BaseModel):
    report_id: uuid.UUID
    question: str
    answer: str
    confidence: str = "high"
    evidence_references: List[str] = []
    disclaimer: str = "AI-assisted analysis based strictly on observed static and runtime telemetry."
