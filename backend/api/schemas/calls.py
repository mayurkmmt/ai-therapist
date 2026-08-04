from pydantic import BaseModel


class CallTokenResponse(BaseModel):
    room_name: str
    token: str
    livekit_url: str
    max_duration_seconds: int
    call_id: int
    metadata: (
        str  # JSON string that frontend must attach to participant when connecting
    )


class EndCallRequest(BaseModel):
    call_id: int
    status: str = "completed"


class EndCallResponse(BaseModel):
    call_id: int
    duration_secs: int | None
    status: str
