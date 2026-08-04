import logging

from dotenv import load_dotenv
from livekit import agents
from livekit.agents import AgentServer, AutoSubscribe, JobProcess
from livekit.plugins import silero

from services.metadata import parse_therapist_metadata
from session_handlers.therapist_handler import handle_therapist_session

load_dotenv()

logger = logging.getLogger(__name__)

server = AgentServer()


def prewarm(proc: JobProcess):
    proc.userdata["vad"] = silero.VAD.load()


server.setup_fnc = prewarm


@server.rtc_session()
async def entrypoint(ctx: agents.JobContext) -> None:
    await ctx.connect(auto_subscribe=AutoSubscribe.AUDIO_ONLY)
    participant = await ctx.wait_for_participant()

    # Parse metadata from participant (same pattern as secondbody/agents)
    metadata = parse_therapist_metadata(participant.metadata)
    logger.info(
        f"Participant joined: {participant.identity}, metadata: {participant.metadata}"
    )

    await handle_therapist_session(ctx, metadata)


if __name__ == "__main__":
    agents.cli.run_app(server)
