from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.modules.users.models import User, UserInterest
from app.modules.users.schemas import UserProfileUpdate


def get_user_with_interests(db: Session, user_id) -> User | None:
    stmt = (
        select(User)
        .options(selectinload(User.interests))
        .where(User.id == user_id)
    )
    return db.scalar(stmt)


def get_user_by_username(db: Session, username: str) -> User | None:
    cleaned = username.strip().lstrip("@").lower()
    stmt = (
        select(User)
        .options(selectinload(User.interests))
        .where(User.username == cleaned, User.is_active.is_(True))
    )
    return db.scalar(stmt)


def update_user_profile(
    db: Session,
    user: User,
    payload: UserProfileUpdate,
) -> User:
    if payload.full_name is not None:
        user.full_name = payload.full_name
    if payload.bio is not None:
        user.bio = payload.bio.strip() or None
    if payload.avatar_url is not None:
        user.avatar_url = payload.avatar_url.strip() or None

    db.add(user)
    db.commit()
    db.refresh(user)
    return get_user_with_interests(db, user.id) or user


def replace_user_interests(
    db: Session,
    user: User,
    tags: list[str],
) -> User:
    existing = db.scalars(
        select(UserInterest).where(UserInterest.user_id == user.id)
    ).all()
    for row in existing:
        db.delete(row)
    db.flush()

    for tag in tags:
        db.add(UserInterest(user_id=user.id, tag=tag))

    db.commit()
    return get_user_with_interests(db, user.id) or user
