from fastapi import APIRouter
from datetime import datetime

router = APIRouter()

@router.get("/health", tags=["health"])
def health():
    return {
        "status": "ok",
        "timestamp": datetime.utcnow().isoformat()
    }
