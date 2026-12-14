import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_health_endpoint(client: AsyncClient):
    res = await client.get("/api/v1/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert data["service"] == "Sentinel Mobile"

@pytest.mark.asyncio
async def test_auth_registration_and_login(client: AsyncClient):
    # Register user
    reg_payload = {
        "email": "analyst.test@sentinelmobile.org",
        "password": "SecurePassword2026!",
        "full_name": "Test Cyber Analyst",
        "role": "security_analyst",
        "organization_name": "Sentinel Cyber Fleet"
    }
    reg_res = await client.post("/api/v1/auth/register", json=reg_payload)
    assert reg_res.status_code == 200
    token_data = reg_res.json()
    assert "access_token" in token_data
    assert token_data["role"] == "security_analyst"

    # Login user
    login_payload = {
        "email": "analyst.test@sentinelmobile.org",
        "password": "SecurePassword2026!"
    }
    login_res = await client.post("/api/v1/auth/login", json=login_payload)
    assert login_res.status_code == 200
    assert "access_token" in login_res.json()

    # Authenticated /me endpoint
    headers = {"Authorization": f"Bearer {token_data['access_token']}"}
    me_res = await client.get("/api/v1/auth/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "analyst.test@sentinelmobile.org"

@pytest.mark.asyncio
async def test_device_registration(client: AsyncClient):
    # Register user first
    reg_payload = {
        "email": "device.owner@sentinelmobile.org",
        "password": "SecurePassword2026!",
        "full_name": "Device Owner"
    }
    reg_res = await client.post("/api/v1/auth/register", json=reg_payload)
    token = reg_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    device_payload = {
        "device_identifier": "test-pixel-device-uuid-9999",
        "platform": "android",
        "model": "Pixel 8 Pro",
        "os_version": "14.0",
        "security_patch_level": "2026-11-01",
        "is_rooted_or_jailbroken": False
    }
    dev_res = await client.post("/api/v1/devices/register", json=device_payload, headers=headers)
    assert dev_res.status_code == 200
    assert dev_res.json()["overall_security_status"] == "secure"
