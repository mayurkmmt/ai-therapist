from datetime import datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from db.models import CallHistory, User


async def get_user_by_email(session: AsyncSession, email: str) -> User | None:
    result = await session.execute(select(User).where(User.email == email))
    return result.scalar_one_or_none()


async def create_user(session: AsyncSession, email: str, password_hash: str) -> User:
    user = User(email=email, password_hash=password_hash)
    session.add(user)
    await session.commit()
    await session.refresh(user)
    return user


async def create_call_record(
    session: AsyncSession, user_id: int, room_name: str
) -> CallHistory:
    call = CallHistory(
        user_id=user_id,
        room_name=room_name,
        started_at=datetime.now(timezone.utc),
        status="in_progress",
    )
    session.add(call)
    await session.commit()
    await session.refresh(call)
    return call


async def end_call_record(
    session: AsyncSession, call_id: int, user_id: int, status: str = "completed"
) -> CallHistory | None:
    result = await session.execute(
        select(CallHistory).where(
            CallHistory.id == call_id, CallHistory.user_id == user_id
        )
    )
    call = result.scalar_one_or_none()
    if not call:
        return None

    now = datetime.now(timezone.utc)
    call.ended_at = now
    started = (
        call.started_at.replace(tzinfo=timezone.utc)
        if call.started_at.tzinfo is None
        else call.started_at
    )
    call.duration_secs = int((now - started).total_seconds())
    call.status = status
    await session.commit()
    await session.refresh(call)
    return call


async def get_call_history(
    session: AsyncSession, user_id: int, page: int = 1, limit: int = 20
) -> tuple[list[CallHistory], int]:
    # Total count
    count_result = await session.execute(
        select(func.count())
        .select_from(CallHistory)
        .where(CallHistory.user_id == user_id)
    )
    total = count_result.scalar()

    # Paginated results
    offset = (page - 1) * limit
    result = await session.execute(
        select(CallHistory)
        .where(CallHistory.user_id == user_id)
        .order_by(CallHistory.started_at.desc())
        .offset(offset)
        .limit(limit)
    )
    calls = list(result.scalars().all())
    return calls, total
