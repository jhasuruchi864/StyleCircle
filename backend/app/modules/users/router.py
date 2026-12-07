from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.session import get_db
from app.modules.users.models import User
from app.modules.users.schemas import (
    InterestsUpdateRequest,
    UserProfileUpdate,
    UserPublic,
)
from app.modules.users.service import (
    get_user_by_username,
    get_user_with_interests,
    replace_user_interests,
    update_user_profile,
)

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=UserPublic)
def read_me(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> User:
    """Return the currently authenticated user's profile and interests."""
    return get_user_with_interests(db, current_user.id) or current_user


@router.patch("/me", response_model=UserPublic)
def patch_me(
    payload: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> User:
    """Update the authenticated user's profile fields."""
    return update_user_profile(db, current_user, payload)


@router.put("/me/interests", response_model=UserPublic)
def put_my_interests(
    payload: InterestsUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> User:
    """Replace the authenticated user's fashion interest tags."""
    return replace_user_interests(db, current_user, payload.interests)


@router.get("/{username}", response_model=UserPublic)
def read_public_profile(
    username: str,
    db: Session = Depends(get_db),
) -> User:
    """Fetch a public user profile by username."""
    user = get_user_by_username(db, username)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found.",
        )
    return user
