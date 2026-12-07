from sqlalchemy import Engine, create_engine, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import DeclarativeBase

from app.core.config import get_settings


class Base(DeclarativeBase):
    """Base declarative class for all SQLAlchemy ORM models."""


def _build_engine() -> Engine | None:
    """Build the SQLAlchemy Engine from DATABASE_URL without exposing credentials."""
    settings = get_settings()
    db_url = settings.database_url.strip()
    if not db_url:
        return None

    engine_kwargs: dict = {
        "pool_pre_ping": True,
    }
    if db_url.startswith("sqlite"):
        engine_kwargs["connect_args"] = {"check_same_thread": False}
    else:
        # Fail fast if PostgreSQL is unreachable instead of hanging requests
        engine_kwargs["connect_args"] = {"connect_timeout": 3}

    return create_engine(db_url, **engine_kwargs)


engine: Engine | None = _build_engine()


def get_engine() -> Engine:
    """Return the active SQLAlchemy Engine or raise a safe configuration error."""
    if engine is None:
        raise RuntimeError(
            "Database is not configured. Set DATABASE_URL in backend/.env."
        )
    return engine


def verify_database_connection() -> tuple[bool, str]:
    """
    Safely verify database connectivity with SELECT 1.
    Never exposes raw connection strings, usernames, or passwords on failure.
    """
    if engine is None:
        return (
            False,
            "Database is not configured. Set DATABASE_URL in backend/.env.",
        )

    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return True, "PostgreSQL connection is healthy."
    except SQLAlchemyError:
        return (
            False,
            "Unable to connect to the database. Verify DATABASE_URL and ensure PostgreSQL is running.",
        )
    except Exception:
        return (
            False,
            "Database health check failed due to a connection error.",
        )
