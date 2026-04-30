from fastapi import APIRouter

from api.routes.auth import router as auth_router
from api.routes.calls import router as calls_router
from api.routes.health import router as health_router
from api.routes.history import router as history_router

api_router = APIRouter(prefix="/api/v1")
api_router.include_router(health_router, tags=["Health"])
api_router.include_router(auth_router, prefix="/auth", tags=["Auth"])
api_router.include_router(calls_router, prefix="/calls", tags=["Calls"])
api_router.include_router(history_router, prefix="/history", tags=["History"])
