from fastapi import APIRouter, Depends, Query, Request
from sqlalchemy.ext.asyncio import AsyncSession

from api.schemas.history import CallHistoryItem, CallHistoryResponse
from db.engine import get_session
from db.queries import get_call_history

router = APIRouter()


@router.get("", response_model=CallHistoryResponse)
async def get_history(
    request: Request,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    session: AsyncSession = Depends(get_session),
):
    user_id = request.state.user_id
    calls, total = await get_call_history(session, user_id, page, limit)

    return CallHistoryResponse(
        calls=[
            CallHistoryItem(
                call_id=c.id,
                started_at=c.started_at,
                ended_at=c.ended_at,
                duration_secs=c.duration_secs,
                status=c.status,
            )
            for c in calls
        ],
        total=total,
        page=page,
        limit=limit,
    )
