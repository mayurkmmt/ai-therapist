import json
from unittest.mock import patch

import pytest
from httpx import AsyncClient

from api.services.auth_service import create_jwt_token


@pytest.fixture
def auth_headers():
    token = create_jwt_token(user_id=1, email="test@example.com")
    return {"Authorization": f"Bearer {token}"}


@pytest.mark.asyncio
@patch("api.routes.calls.create_call_record")
async def test_get_call_token(
    mock_create_call_record, async_client: AsyncClient, auth_headers
):
    from api.app import app
    from db.engine import get_session

    app.dependency_overrides[get_session] = lambda: None

    class MockCall:
        id = 123

    mock_create_call_record.return_value = MockCall()

    response = await async_client.post("/api/v1/calls/token", headers=auth_headers)

    assert response.status_code == 200
    data = response.json()
    assert "room_name" in data
    assert "token" in data
    assert "livekit_url" in data
    assert data["call_id"] == 123
    metadata = json.loads(data["metadata"])
    assert metadata["user_id"] == 1
    assert metadata["user_email"] == "test@example.com"


@pytest.mark.asyncio
@patch("api.routes.calls.end_call_record")
async def test_end_call(mock_end_call_record, async_client: AsyncClient, auth_headers):
    from api.app import app
    from db.engine import get_session

    app.dependency_overrides[get_session] = lambda: None

    class MockCall:
        id = 123
        duration_secs = 45
        status = "completed"

    mock_end_call_record.return_value = MockCall()

    response = await async_client.post(
        "/api/v1/calls/end",
        json={"call_id": 123, "status": "completed"},
        headers=auth_headers,
    )

    assert response.status_code == 200
    data = response.json()
    assert data["call_id"] == 123
    assert data["duration_secs"] == 45
    assert data["status"] == "completed"


@pytest.mark.asyncio
@patch("api.routes.calls.end_call_record")
async def test_end_call_not_found(
    mock_end_call_record, async_client: AsyncClient, auth_headers
):
    from api.app import app
    from db.engine import get_session

    app.dependency_overrides[get_session] = lambda: None

    mock_end_call_record.return_value = None

    response = await async_client.post(
        "/api/v1/calls/end",
        json={"call_id": 999, "status": "completed"},
        headers=auth_headers,
    )

    assert response.status_code == 404
