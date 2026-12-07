from collections.abc import Generator

from fastapi import HTTPException, status
from sqlalchemy.orm import Session, sessionmaker

from app.core.database import get_engine


def create_session_factory() -> sessionmaker[Session] | None:
    """Create a SQLAlchemy sessionmaker bound to the configured database engine."""
    try:
        db_engine = get_engine()
    except RuntimeError:
        return None

    return sessionmaker(
        bind=db_engine,
        autocommit=False,
        autoflush=False,
        expire_on_commit=False,
    )


SessionLocal: sessionmaker[Session] | None = create_session_factory()


def get_db() -> Generator[Session, None, None]:
    """FastAPI dependency yielding a scoped SQLAlchemy database session per request."""
    if SessionLocal is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database is not configured. Set DATABASE_URL in backend/.env.",
        )

    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
