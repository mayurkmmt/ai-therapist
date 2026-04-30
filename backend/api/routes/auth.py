from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from api.schemas.auth import LoginRequest, LoginResponse
from api.services.auth_service import create_jwt_token, hash_password, verify_password
from db.engine import get_session
from db.queries import create_user, get_user_by_email

router = APIRouter()


@router.post("/login", response_model=LoginResponse)
async def login(body: LoginRequest, session: AsyncSession = Depends(get_session)):
    user = await get_user_by_email(session, body.email)

    if user:
        if not verify_password(body.password, user.password_hash):
            raise HTTPException(
                status_code=400,
                detail="Email already registered with a different password",
            )
    else:
        user = await create_user(session, body.email, hash_password(body.password))

    token = create_jwt_token(user.id, user.email)

    return LoginResponse(
        access_token=token,
        user_id=user.id,
        email=user.email,
    )
