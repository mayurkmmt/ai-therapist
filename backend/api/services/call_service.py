import time

from livekit import api as livekit_api

from config.settings import (
    LIVEKIT_API_KEY,
    LIVEKIT_API_SECRET,
    MAX_CALL_DURATION_SECONDS,
)


def generate_livekit_token(user_id: int, room_name: str) -> str:
    token = livekit_api.AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET)
    token.with_identity(str(user_id))
    token.with_name(f"user-{user_id}")
    token.with_grants(
        livekit_api.VideoGrants(
            room_join=True,
            room=room_name,
            can_publish=True,
            can_subscribe=True,
        )
    )
    return token.to_jwt()


def generate_room_name(user_id: int) -> str:
    return f"therapist-{user_id}-{int(time.time())}"


def get_max_call_duration() -> int:
    return MAX_CALL_DURATION_SECONDS
