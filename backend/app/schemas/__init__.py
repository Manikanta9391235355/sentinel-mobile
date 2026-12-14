from app.schemas.auth import (
    Token,
    TokenPayload,
    LoginRequest,
    RegisterRequest,
    UserResponse,
)
from app.schemas.app_asset import (
    AppAssetResponse,
    AppInventoryItem,
)
from app.schemas.scan import (
    ScanTimelineEvent,
    ScanJobCreate,
    ScanJobResponse,
)
from app.schemas.finding import (
    FindingResponse,
)
from app.schemas.report import (
    RiskScoreDimension,
    RiskAssessmentResponse,
    SecurityReportResponse,
)
from app.schemas.monitoring import (
    MonitoringSessionCreate,
    MonitoringSessionResponse,
    BehaviorEventCreate,
    BehaviorEventResponse,
)
from app.schemas.alert import (
    AlertResponse,
    AlertUpdate,
)
from app.schemas.threat_intel import (
    ThreatIndicatorCheck,
    ThreatIndicatorResponse,
)
from app.schemas.consent import (
    ConsentRecordCreate,
    ConsentRecordResponse,
    DataExportResponse,
)
from app.schemas.llm import (
    LLMExecutiveSummary,
    LLMQueryRequest,
    LLMQueryResponse,
)

# Friendly aliases
UserCreate = RegisterRequest
UserLogin = LoginRequest

__all__ = [
    "Token",
    "TokenPayload",
    "LoginRequest",
    "RegisterRequest",
    "UserResponse",
    "UserCreate",
    "UserLogin",
    "AppAssetResponse",
    "AppInventoryItem",
    "ScanTimelineEvent",
    "ScanJobCreate",
    "ScanJobResponse",
    "FindingResponse",
    "RiskScoreDimension",
    "RiskAssessmentResponse",
    "SecurityReportResponse",
    "MonitoringSessionCreate",
    "MonitoringSessionResponse",
    "BehaviorEventCreate",
    "BehaviorEventResponse",
    "AlertResponse",
    "AlertUpdate",
    "ThreatIndicatorCheck",
    "ThreatIndicatorResponse",
    "ConsentRecordCreate",
    "ConsentRecordResponse",
    "DataExportResponse",
    "LLMExecutiveSummary",
    "LLMQueryRequest",
    "LLMQueryResponse",
]
