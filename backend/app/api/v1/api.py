from fastapi import APIRouter
from app.api.v1.auth import router as auth_router
from app.api.v1.uploads import router as uploads_router
from app.api.v1.scans import router as scans_router
from app.api.v1.reports import router as reports_router
from app.api.v1.monitoring import router as monitoring_router
from app.api.v1.alerts import router as alerts_router
from app.api.v1.threat_intel import router as threat_intel_router
from app.api.v1.devices import router as devices_router
from app.api.v1.consent import router as consent_router
from app.api.v1.llm_analyst import router as analyst_router

api_router = APIRouter()

api_router.include_router(auth_router)
api_router.include_router(uploads_router)
api_router.include_router(scans_router)
api_router.include_router(reports_router)
api_router.include_router(monitoring_router)
api_router.include_router(alerts_router)
api_router.include_router(threat_intel_router)
api_router.include_router(devices_router)
api_router.include_router(consent_router)
api_router.include_router(analyst_router)
