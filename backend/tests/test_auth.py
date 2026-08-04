from unittest.mock import patch

import pytest
from httpx import AsyncClient

from api.services.auth_service import hash_password


@pytest.mark.asyncio
@patch("api.routes.auth.get_user_by_email")
@patch("api.routes.auth.create_user")
async def test_login_new_user(
    mock_create_user, mock_get_user_by_email, async_client: AsyncClient, monkeypatch
):
    from api.app import app
    from db.engine import get_session

    app.dependency_overrides[get_session] = lambda: None

    # Mock user not found -> new user created
    mock_get_user_by_email.return_value = None

    # Mock create_user return object
    class MockUser:
        id = 1
        email = "test@example.com"

    mock_create_user.return_value = MockUser()

    response = await async_client.post(
        "/api/v1/auth/login",
        json={"email": "test@example.com", "password": "password123"},
    )

    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user_id"] == 1
    assert data["email"] == "test@example.com"
    mock_create_user.assert_called_once()


@pytest.mark.asyncio
@patch("api.routes.auth.get_user_by_email")
async def test_login_existing_user_correct_password(
    mock_get_user_by_email, async_client: AsyncClient
):
    from api.app import app
    from db.engine import get_session

    app.dependency_overrides[get_session] = lambda: None

    class MockUser:
        id = 1
        email = "test@example.com"
        password_hash = hash_password("password123")

    mock_get_user_by_email.return_value = MockUser()

    response = await async_client.post(
        "/api/v1/auth/login",
        json={"email": "test@example.com", "password": "password123"},
    )

    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user_id"] == 1
    assert data["email"] == "test@example.com"


@pytest.mark.asyncio
@patch("api.routes.auth.get_user_by_email")
async def test_login_existing_user_wrong_password(
    mock_get_user_by_email, async_client: AsyncClient
):
    from api.app import app
    from db.engine import get_session

    app.dependency_overrides[get_session] = lambda: None

    class MockUser:
        id = 1
        email = "test@example.com"
        password_hash = hash_password("password123")

    mock_get_user_by_email.return_value = MockUser()

    response = await async_client.post(
        "/api/v1/auth/login",
        json={"email": "test@example.com", "password": "wrongpassword"},
    )

    assert response.status_code == 400
    assert (
        response.json()["detail"]
        == "Email already registered with a different password"
    )
