import asyncio
import logging
from pathlib import Path

from livekit import agents, api
from livekit.agents import Agent, AgentSession
from livekit.plugins import deepgram, elevenlabs, openai, silero

from config.settings import (
    ELEVENLABS_API_KEY,
    ELEVENLABS_VOICE_ID,
    MAX_CALL_DURATION_SECONDS,
    OPENAI_MODEL,
)
from services.metadata import TherapistMetadata

logger = logging.getLogger("session_handlers.therapist_handler")

PROMPT_PATH = Path(__file__).resolve().parent.parent / "prompts" / "therapist_prompt.txt"


def load_therapist_prompt() -> str:
    return PROMPT_PATH.read_text()


class TherapistAgent(Agent):
    def __init__(self, metadata: TherapistMetadata):
        base_prompt = load_therapist_prompt()

        # Append user-specific context from metadata (like secondbody does)
        if metadata.user_name or metadata.user_email:
            base_prompt += f"""

## Current Session Info
<user_info>
User Name: {metadata.user_name or 'Unknown'}
User Email: {metadata.user_email or 'Unknown'}
Preferred Language: {metadata.language}
</user_info>

If the user has a name, use it naturally in conversation to make the session feel personal.
You must speak in **{metadata.language}**.
"""

        super().__init__(instructions=base_prompt)


async def handle_therapist_session(
    ctx: agents.JobContext, metadata: TherapistMetadata
) -> None:
    # Use voice_id from metadata if provided, otherwise fall back to env config
    voice_id = metadata.voice_id if metadata.voice_id else ELEVENLABS_VOICE_ID

    session = AgentSession(
        vad=ctx.proc.userdata["vad"],
        stt=deepgram.STT(model="nova-3"),
        llm=openai.LLM(model=OPENAI_MODEL),
        tts=elevenlabs.TTS(
            voice_id=voice_id,
            model="eleven_turbo_v2_5",
            api_key=ELEVENLABS_API_KEY,
        ),
    )

    await session.start(
        agent=TherapistAgent(metadata),
        room=ctx.room,
    )

    # Personalize greeting if we have the user's name
    if metadata.user_name:
        greeting = (
            f"Hello {metadata.user_name}, welcome to your session. "
            "I'm Ava, your wellness companion. How are you feeling today?"
        )
    else:
        greeting = (
            "Hello, welcome to your session. I'm Ava, your wellness companion. "
            "How are you feeling today?"
        )

    await session.say(greeting, allow_interruptions=True)

    # Enforce max call duration if configured
    max_duration = MAX_CALL_DURATION_SECONDS
    if max_duration > 0:
        await _enforce_call_duration(session, ctx, max_duration)


async def _enforce_call_duration(
    session: AgentSession, ctx: agents.JobContext, max_duration: int
) -> None:
    warning_time = max(0, max_duration - 15)

    await asyncio.sleep(warning_time)

    try:
        await session.say(
            "I want to let you know we have about fifteen seconds left in our session.",
            allow_interruptions=True,
        )
    except Exception:
        logger.warning("Could not deliver time warning")

    remaining = max_duration - warning_time
    await asyncio.sleep(remaining)

    try:
        await session.say(
            "Our session time has come to an end. Remember, it's okay to seek help "
            "whenever you need it. Take care of yourself.",
            allow_interruptions=False,
        )
        await asyncio.sleep(3)
    except Exception:
        logger.warning("Could not deliver closing message")

    try:
        await ctx.api.room.delete_room(api.DeleteRoomRequest(room=ctx.room.name))
    except Exception:
        logger.exception("Failed to delete room %s", ctx.room.name)
