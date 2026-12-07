from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.pool import StaticPool

import app.core.database as db_module
import app.main as main_module


def test_health_endpoint(client: TestClient) -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_db_health_reports_connected_when_engine_succeeds(
    client: TestClient,
    monkeypatch,
) -> None:
    in_memory = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    monkeypatch.setattr(db_module, "engine", in_memory)

    response = client.get("/db-health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["database"] == "connected"


def test_db_health_handles_errors_without_exposing_passwords(
    client: TestClient,
    monkeypatch,
) -> None:
    def broken_check() -> tuple[bool, str]:
        return (
            False,
            "Unable to connect to the database. Verify DATABASE_URL and ensure PostgreSQL is running.",
        )

    monkeypatch.setattr(main_module, "verify_database_connection", broken_check)

    response = client.get("/db-health")
    assert response.status_code == 503
    body = response.json()
    assert body["status"] == "error"
    assert body["database"] == "disconnected"
    assert "YOUR_PASSWORD" not in body["detail"]
    assert "postgresql://" not in body["detail"]
