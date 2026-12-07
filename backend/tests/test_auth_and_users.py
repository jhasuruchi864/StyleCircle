from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.modules.auth.service import create_password_reset


def _register_payload(
    email: str = "aanya@stylecircle.com",
    username: str = "aanya.styles",
    password: str = "Style1234",
) -> dict:
    return {
        "full_name": "Aanya Sharma",
        "username": username,
        "email": email,
        "password": password,
        "accepted_terms": True,
    }


def test_register_and_login_flow(client: TestClient) -> None:
    reg_res = client.post("/api/v1/auth/register", json=_register_payload())
    assert reg_res.status_code == 201, reg_res.text
    reg_data = reg_res.json()
    assert reg_data["access_token"]
    assert reg_data["refresh_token"]
    assert reg_data["user"]["username"] == "aanya.styles"
    assert reg_data["user"]["email"] == "aanya@stylecircle.com"

    # Duplicate email rejected
    dup_res = client.post(
        "/api/v1/auth/register",
        json=_register_payload(username="aanya.other"),
    )
    assert dup_res.status_code == 409

    # Wrong password rejected
    bad_login = client.post(
        "/api/v1/auth/login",
        json={"email": "aanya@stylecircle.com", "password": "WrongPassword1"},
    )
    assert bad_login.status_code == 401

    # Valid login succeeds
    ok_login = client.post(
        "/api/v1/auth/login",
        json={"email": "AANYA@stylecircle.com", "password": "Style1234"},
    )
    assert ok_login.status_code == 200
    assert ok_login.json()["user"]["username"] == "aanya.styles"


def test_protected_profile_and_interests(client: TestClient) -> None:
    unauth = client.get("/api/v1/users/me")
    assert unauth.status_code == 401

    reg = client.post("/api/v1/auth/register", json=_register_payload()).json()
    headers = {"Authorization": f"Bearer {reg['access_token']}"}

    me_res = client.get("/api/v1/users/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["username"] == "aanya.styles"

    patch_res = client.patch(
        "/api/v1/users/me",
        headers=headers,
        json={"bio": "Minimalist linen & archival silhouettes."},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["bio"] == "Minimalist linen & archival silhouettes."

    interests_res = client.put(
        "/api/v1/users/me/interests",
        headers=headers,
        json={"interests": ["Minimalist", "Streetwear", "minimalist"]},
    )
    assert interests_res.status_code == 200
    assert interests_res.json()["interests"] == ["minimalist", "streetwear"]


def test_refresh_token_rotation_and_logout(client: TestClient) -> None:
    reg = client.post("/api/v1/auth/register", json=_register_payload()).json()
    old_refresh = reg["refresh_token"]

    refreshed = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": old_refresh},
    )
    assert refreshed.status_code == 200
    new_refresh = refreshed.json()["refresh_token"]
    assert new_refresh != old_refresh

    # Reusing rotated refresh token must fail
    reuse_old = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": old_refresh},
    )
    assert reuse_old.status_code == 401

    # Logout revokes active refresh token
    logout_res = client.post(
        "/api/v1/auth/logout",
        json={"refresh_token": new_refresh},
    )
    assert logout_res.status_code == 200

    after_logout = client.post(
        "/api/v1/auth/refresh",
        json={"refresh_token": new_refresh},
    )
    assert after_logout.status_code == 401


def test_forgot_and_reset_password(
    client: TestClient,
    db_session: Session,
) -> None:
    client.post("/api/v1/auth/register", json=_register_payload())

    forgot_res = client.post(
        "/api/v1/auth/forgot-password",
        json={"email": "aanya@stylecircle.com"},
    )
    assert forgot_res.status_code == 200

    raw_token = create_password_reset(db_session, "aanya@stylecircle.com")
    assert raw_token is not None

    reset_res = client.post(
        "/api/v1/auth/reset-password",
        json={"token": raw_token, "new_password": "NewStylePassword9"},
    )
    assert reset_res.status_code == 200

    # Single-use reset token cannot be reused
    reuse_res = client.post(
        "/api/v1/auth/reset-password",
        json={"token": raw_token, "new_password": "AnotherPassword9"},
    )
    assert reuse_res.status_code == 400

    # New password logs in successfully
    login_res = client.post(
        "/api/v1/auth/login",
        json={
            "email": "aanya@stylecircle.com",
            "password": "NewStylePassword9",
        },
    )
    assert login_res.status_code == 200
