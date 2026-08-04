from datetime import datetime, timezone
from unittest.mock import patch

import pytest
from httpx import AsyncClient

from api.services.auth_service import create_jwt_token


@pytest.fixture
def auth_headers():
    token = create_jwt_token(user_id=1, email="test@example.com")
    return {"Authorization": f"Bearer {token}"}


@pytest.mark.asyncio
@patch("api.routes.history.get_call_history")
async def test_get_history(
    mock_get_call_history, async_client: AsyncClient, auth_headers
):
    from api.app import app
    from db.engine import get_session

    app.dependency_overrides[get_session] = lambda: None

    class MockCall:
        id = 1
        started_at = datetime.now(timezone.utc)
        ended_at = datetime.now(timezone.utc)
        duration_secs = 120
        status = "completed"

    mock_get_call_history.return_value = ([MockCall()], 1)

    response = await async_client.get(
        "/api/v1/history?page=1&limit=20", headers=auth_headers
    )

    assert response.status_code == 200
    data = response.json()
    assert "calls" in data
    assert len(data["calls"]) == 1
    assert data["total"] == 1
    assert data["page"] == 1
    assert data["limit"] == 20
