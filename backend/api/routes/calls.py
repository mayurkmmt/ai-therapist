import json

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.ext.asyncio import AsyncSession

from api.schemas.calls import CallTokenResponse, EndCallRequest, EndCallResponse
from api.services.call_service import (
    generate_livekit_token,
    generate_room_name,
    get_max_call_duration,
)
from config.settings import LIVEKIT_URL
from db.engine import get_session
from db.queries import create_call_record, end_call_record

router = APIRouter()


@router.post("/token", response_model=CallTokenResponse)
async def get_call_token(
    request: Request, session: AsyncSession = Depends(get_session)
):
    user_id = request.state.user_id
    user_email = request.state.jwt_claims.get("email", "")
    room_name = generate_room_name(user_id)

    # Build metadata JSON that the frontend must attach to the participant
    # when connecting to LiveKit (same pattern as secondbody/agents)
    metadata = {
        "agent": "therapist",
        "user_id": user_id,
        "user_email": user_email,
        "user_name": user_email.split("@")[0] if user_email else "",
        "language": "English",
    }

    token = generate_livekit_token(user_id, room_name)
    call = await create_call_record(session, user_id, room_name)

    return CallTokenResponse(
        room_name=room_name,
        token=token,
        livekit_url=LIVEKIT_URL,
        max_duration_seconds=get_max_call_duration(),
        call_id=call.id,
        metadata=json.dumps(metadata),
    )


@router.post("/end", response_model=EndCallResponse)
async def end_call(
    body: EndCallRequest,
    request: Request,
    session: AsyncSession = Depends(get_session),
):
    user_id = request.state.user_id
    call = await end_call_record(session, body.call_id, user_id, body.status)

    if not call:
        raise HTTPException(status_code=404, detail="Call not found")

    return EndCallResponse(
        call_id=call.id,
        duration_secs=call.duration_secs,
        status=call.status,
    )
