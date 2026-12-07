from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.config import get_settings
from app.core.security import (
    create_access_token,
    generate_opaque_token,
    hash_password,
    hash_token,
    verify_password,
)
from app.modules.auth.models import PasswordResetToken, RefreshToken
from app.modules.auth.schemas import (
    LoginRequest,
    RegisterRequest,
    ResetPasswordRequest,
    TokenResponse,
)
from app.modules.users.models import User
from app.modules.users.schemas import UserPublic


def _ensure_utc(dt: datetime) -> datetime:
    """Normalize naive datetimes (e.g. from SQLite tests) to UTC-aware."""
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt


def _issue_session_tokens(
    db: Session,
    user: User,
    device_info: str | None = None,
) -> TokenResponse:
    settings = get_settings()
    access_token, expires_in = create_access_token(user.id, user.username)
    raw_refresh = generate_opaque_token()
    refresh_expires = datetime.now(timezone.utc) + timedelta(
        days=settings.jwt_refresh_expire_days
    )

    db.add(
        RefreshToken(
            user_id=user.id,
            token_hash=hash_token(raw_refresh),
            device_info=device_info,
            expires_at=refresh_expires,
        )
    )
    db.commit()

    refreshed_user = db.scalar(
        select(User).options(selectinload(User.interests)).where(User.id == user.id)
    ) or user

    return TokenResponse(
        access_token=access_token,
        refresh_token=raw_refresh,
        expires_in=expires_in,
        user=UserPublic.model_validate(refreshed_user),
    )


def register_user(db: Session, payload: RegisterRequest) -> TokenResponse:
    existing_email = db.scalar(select(User).where(User.email == payload.email))
    if existing_email is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    existing_username = db.scalar(
        select(User).where(User.username == payload.username)
    )
    if existing_username is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This username is already taken.",
        )

    user = User(
        full_name=payload.full_name,
        username=payload.username,
        email=payload.email,
        password_hash=hash_password(payload.password),
    )
    db.add(user)
    db.flush()

    return _issue_session_tokens(db, user)


def login_user(db: Session, payload: LoginRequest) -> TokenResponse:
    user = db.scalar(
        select(User)
        .options(selectinload(User.interests))
        .where(User.email == payload.email)
    )
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been deactivated.",
        )

    return _issue_session_tokens(db, user, device_info=payload.device_info)


def rotate_refresh_token(
    db: Session,
    raw_refresh_token: str,
    device_info: str | None = None,
) -> TokenResponse:
    now = datetime.now(timezone.utc)
    token_record = db.scalar(
        select(RefreshToken).where(
            RefreshToken.token_hash == hash_token(raw_refresh_token)
        )
    )

    if (
        token_record is None
        or token_record.revoked_at is not None
        or _ensure_utc(token_record.expires_at) <= now
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token.",
        )

    user = db.scalar(
        select(User)
        .options(selectinload(User.interests))
        .where(User.id == token_record.user_id)
    )
    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account is unavailable.",
        )

    token_record.revoked_at = now
    db.add(token_record)

    return _issue_session_tokens(
        db,
        user,
        device_info=device_info or token_record.device_info,
    )


def revoke_refresh_token(db: Session, raw_refresh_token: str) -> None:
    token_record = db.scalar(
        select(RefreshToken).where(
            RefreshToken.token_hash == hash_token(raw_refresh_token)
        )
    )
    if token_record is not None and token_record.revoked_at is None:
        token_record.revoked_at = datetime.now(timezone.utc)
        db.add(token_record)
        db.commit()


def create_password_reset(db: Session, email: str) -> str | None:
    """Create a single-use password reset token if the active account exists."""
    user = db.scalar(
        select(User).where(User.email == email, User.is_active.is_(True))
    )
    if user is None:
        return None

    settings = get_settings()
    raw_token = generate_opaque_token()
    expires_at = datetime.now(timezone.utc) + timedelta(
        minutes=settings.password_reset_expire_minutes
    )

    db.add(
        PasswordResetToken(
            user_id=user.id,
            token_hash=hash_token(raw_token),
            expires_at=expires_at,
        )
    )
    db.commit()
    return raw_token


def reset_password_with_token(
    db: Session,
    payload: ResetPasswordRequest,
) -> None:
    now = datetime.now(timezone.utc)
    reset_record = db.scalar(
        select(PasswordResetToken).where(
            PasswordResetToken.token_hash == hash_token(payload.token)
        )
    )

    if (
        reset_record is None
        or reset_record.used_at is not None
        or _ensure_utc(reset_record.expires_at) <= now
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired password reset token.",
        )

    user = db.get(User, reset_record.user_id)
    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Account is unavailable for password reset.",
        )

    user.password_hash = hash_password(payload.new_password)
    reset_record.used_at = now
    db.add(user)
    db.add(reset_record)

    # Revoke active refresh tokens after password reset
    active_tokens = db.scalars(
        select(RefreshToken).where(
            RefreshToken.user_id == user.id,
            RefreshToken.revoked_at.is_(None),
        )
    ).all()
    for token in active_tokens:
        token.revoked_at = now
        db.add(token)

    db.commit()
