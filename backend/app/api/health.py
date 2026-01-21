from fastapi import APIRouter

# Create a router for health endpoints
router = APIRouter(
    prefix="/health",
    tags=["Health"]
)

# Health check endpoint
@router.get("")
def health_check():
    return {
        "status": "ok",
        "service": "backend",
        "ai_enabled": False
    }
