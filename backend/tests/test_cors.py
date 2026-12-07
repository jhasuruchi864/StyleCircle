import pytest
from fastapi.testclient import TestClient
from sqlalchemy.exc import OperationalError

from app.core.session import get_db
from app.main import create_app


@pytest.mark.parametrize(
    "origin",
    ["http://localhost:8081", "http://127.0.0.1:8081"],
)
@pytest.mark.parametrize(
    "path",
    [
        "/api/v1/auth/register",
        "/api/v1/auth/login",
        "/api/v1/auth/forgot-password",
    ],
)
def test_cors_preflight_allows_configured_origins(
    client: TestClient,
    origin: str,
    path: str,
) -> None:
    response = client.options(
        path,
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type,authorization",
        },
    )
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == origin
    assert response.headers.get("access-control-allow-credentials") == "true"


def test_cors_rejects_unlisted_origin(client: TestClient) -> None:
    response = client.options(
        "/api/v1/auth/login",
        headers={
            "Origin": "https://untrusted.example.com",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert response.status_code == 400
    assert "access-control-allow-origin" not in response.headers


def test_db_error_still_includes_cors_headers() -> None:
    app = create_app()

    class BrokenSession:
        def scalar(self, *_args, **_kwargs):
            raise OperationalError("SELECT 1", {}, Exception("connection refused"))

        def close(self) -> None:
            pass

    def override_broken_db():
        yield BrokenSession()

    app.dependency_overrides[get_db] = override_broken_db
    with TestClient(app) as test_client:
        response = test_client.post(
            "/api/v1/auth/register",
            headers={"Origin": "http://localhost:8081"},
            json={
                "full_name": "Aanya Sharma",
                "username": "aanya.styles",
                "email": "aanya@stylecircle.com",
                "password": "Password1",
                "accepted_terms": True,
            },
        )

    assert response.status_code == 503
    assert (
        response.headers.get("access-control-allow-origin")
        == "http://localhost:8081"
    )
    assert (
        response.headers.get("access-control-allow-credentials") == "true"
    )
    assert "YOUR_PASSWORD" not in response.text
