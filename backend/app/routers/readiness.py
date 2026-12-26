"""Role readiness based on explicit, user-supplied evidence."""

from fastapi import APIRouter

from app.schemas.readiness import ReadinessRequest, ReadinessResponse
from app.services.readiness import review_readiness

router = APIRouter(prefix="/readiness", tags=["Role readiness"])


@router.post("/review", response_model=ReadinessResponse)
async def review_role(payload: ReadinessRequest) -> ReadinessResponse:
    return review_readiness(payload)
