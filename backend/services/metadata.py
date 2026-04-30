"""Metadata parsing and validation for therapist sessions.

When the frontend connects a participant to a LiveKit room, it attaches a JSON
metadata string to the participant. This module parses that metadata so the
agent server knows how to configure the session (user info, language, etc.).

Example metadata JSON sent by the frontend:
{
    "agent": "therapist",
    "user_id": 1,
    "user_email": "user@example.com",
    "user_name": "John",
    "language": "English",
    "call_id": 5
}
"""

import logging
import re
from typing import Literal

from pydantic import BaseModel, ConfigDict

from config.settings import ELEVENLABS_VOICE_ID, ENVIRONMENT

logger = logging.getLogger(__name__)


def _sanitize_json(raw: str) -> str:
    """Remove JSON-illegal control characters that break parsing."""
    return re.sub(r"[\x00-\x1f\x7f]", "", raw)


class TherapistMetadata(BaseModel):
    """Participant metadata for therapist sessions.

    Fields:
        agent: Agent type identifier (always "therapist" for this project).
        user_id: The authenticated user's ID from the backend.
        user_email: The user's email address.
        user_name: Display name (optional, used in greeting).
        language: Preferred language for the session.
        voice_id: ElevenLabs voice ID override (optional).
        call_id: The call history record ID from the backend.
    """

    model_config = ConfigDict(strict=False)

    agent: Literal["therapist"] = "therapist"
    user_id: int | str | None = None
    user_email: str = ""
    user_name: str = ""
    language: str = "English"
    voice_id: str = ""
    call_id: int | None = None


def parse_therapist_metadata(participant_metadata: str | None) -> TherapistMetadata:
    """Parse and validate participant metadata from JSON string.

    Args:
        participant_metadata: JSON string from participant.metadata.

    Returns:
        TherapistMetadata instance with parsed data.

    In dev/console mode, returns defaults if no metadata is found
    (so you can test from the LiveKit Playground without passing metadata).
    """
    if participant_metadata and isinstance(participant_metadata, str):
        try:
            return TherapistMetadata.model_validate_json(
                _sanitize_json(participant_metadata)
            )
        except Exception as e:
            logger.error("Failed to parse participant metadata: %s", e)
            # Fall through to defaults in dev mode
            if ENVIRONMENT not in ("console", "dev"):
                raise ValueError("Invalid participant metadata format.") from e

    if ENVIRONMENT in ("console", "dev"):
        logger.info("No metadata found, using default values.")
        return TherapistMetadata()

    raise ValueError("No metadata found in participant data.")
