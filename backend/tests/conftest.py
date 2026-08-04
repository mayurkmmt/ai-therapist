import sys
from pathlib import Path

import pytest
from httpx import ASGITransport, AsyncClient

# Add the project root to sys.path so we can import from api
sys.path.append(str(Path(__file__).parent.parent))

from api.app import app


@pytest.fixture
async def async_client():
    async with AsyncClient(
        transport=ASGITransport(app=app), base_url="http://test"
    ) as ac:
        yield ac
