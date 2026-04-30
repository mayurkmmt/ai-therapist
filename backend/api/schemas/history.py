from datetime import datetime

from pydantic import BaseModel


class CallHistoryItem(BaseModel):
    call_id: int
    started_at: datetime
    ended_at: datetime | None
    duration_secs: int | None
    status: str

    model_config = {"from_attributes": True}


class CallHistoryResponse(BaseModel):
    calls: list[CallHistoryItem]
    total: int
    page: int
    limit: int
