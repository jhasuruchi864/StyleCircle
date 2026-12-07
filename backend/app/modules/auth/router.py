from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.session import get_db
from app.modules.auth.schemas import (
    ForgotPasswordRequest,
    LoginRequest,
    LogoutRequest,
    MessageResponse,
    RefreshTokenRequest,
    RegisterRequest,
    ResetPasswordRequest,
    TokenResponse,
)
from app.modules.auth.service import (
    create_password_reset,
    login_user,
    register_user,
    reset_password_with_token,
    revoke_refresh_token,
    rotate_refresh_token,
)

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(
    payload: RegisterRequest,
    db: Session = Depends(get_db),
) -> TokenResponse:
    """Register a new STYLECIRCLE account and return JWT access/refresh tokens."""
    return register_user(db, payload)


@router.post("/login", response_model=TokenResponse)
def login(
    payload: LoginRequest,
    db: Session = Depends(get_db),
) -> TokenResponse:
    """Authenticate with email and password and issue JWT tokens."""
    return login_user(db, payload)


@router.post("/refresh", response_model=TokenResponse)
def refresh(
    payload: RefreshTokenRequest,
    db: Session = Depends(get_db),
) -> TokenResponse:
    """Rotate a valid refresh token and return fresh JWT tokens."""
    return rotate_refresh_token(
        db,
        payload.refresh_token,
        device_info=payload.device_info,
    )


@router.post("/logout", response_model=MessageResponse)
def logout(
    payload: LogoutRequest,
    db: Session = Depends(get_db),
) -> MessageResponse:
    """Revoke the provided refresh token."""
    revoke_refresh_token(db, payload.refresh_token)
    return MessageResponse(message="Logged out successfully.")


@router.post("/forgot-password", response_model=MessageResponse)
def forgot_password(
    payload: ForgotPasswordRequest,
    db: Session = Depends(get_db),
) -> MessageResponse:
    """Generate a single-use password reset token when an account exists."""
    # Email dispatch integration will send the returned token in production;
    # response remains uniform to prevent account enumeration.
    create_password_reset(db, payload.email)
    return MessageResponse(
        message="If an account matches that email, password reset instructions have been prepared."
    )


@router.post("/reset-password", response_model=MessageResponse)
def reset_password(
    payload: ResetPasswordRequest,
    db: Session = Depends(get_db),
) -> MessageResponse:
    """Reset a user's password using a valid single-use reset token."""
    reset_password_with_token(db, payload)
    return MessageResponse(message="Password has been reset successfully.")
