import jwt
from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from config.settings import AUTH_SECRET_KEY, JWT_ALGORITHM

SKIP_AUTH_PATHS = {
    "/",
    "/health",
    "/api/v1/health",
    "/docs",
    "/openapi.json",
    "/redoc",
    "/api/v1/auth/login",
}


def parse_jwt_token(token: str) -> dict:
    if token.startswith("Bearer "):
        token = token[7:]
    return jwt.decode(token, AUTH_SECRET_KEY, algorithms=[JWT_ALGORITHM])


class JWTAuthMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        if request.method == "OPTIONS" or request.url.path in SKIP_AUTH_PATHS:
            return await call_next(request)

        auth_header = request.headers.get("Authorization")
        if not auth_header:
            return JSONResponse(
                status_code=401, content={"detail": "Missing authorization header"}
            )

        try:
            claims = parse_jwt_token(auth_header)
            request.state.user_id = claims.get("_id")
            request.state.jwt_claims = claims
        except jwt.ExpiredSignatureError:
            return JSONResponse(
                status_code=401, content={"detail": "Token has expired"}
            )
        except jwt.InvalidTokenError:
            return JSONResponse(status_code=401, content={"detail": "Invalid token"})

        return await call_next(request)
