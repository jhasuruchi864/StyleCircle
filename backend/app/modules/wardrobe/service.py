import uuid

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.dependencies import ensure_owner
from app.modules.users.models import User
from app.modules.wardrobe.models import WardrobeItem
from app.modules.wardrobe.schemas import WardrobeItemCreate, WardrobeItemUpdate


def list_user_wardrobe(
    db: Session,
    user_id: uuid.UUID,
    category: str | None = None,
    search: str | None = None,
) -> list[WardrobeItem]:
    stmt = select(WardrobeItem).where(WardrobeItem.user_id == user_id)
    if category and category.lower() != "all":
        stmt = stmt.where(WardrobeItem.category == category)
    stmt = stmt.order_by(WardrobeItem.created_at.desc())
    items = list(db.scalars(stmt).all())

    if search and search.strip():
        q = search.strip().lower()
        items = [
            item
            for item in items
            if q in f"{item.name} {item.category} {item.primary_color} {item.pattern} {item.occasion}".lower()
        ]
    return items


def create_wardrobe_item(
    db: Session,
    user_id: uuid.UUID,
    payload: WardrobeItemCreate,
) -> WardrobeItem:
    item = WardrobeItem(
        user_id=user_id,
        name=payload.name.strip(),
        category=payload.category.strip(),
        sub_category=payload.sub_category.strip() if payload.sub_category else None,
        primary_color=payload.primary_color.strip(),
        secondary_color=payload.secondary_color.strip() if payload.secondary_color else None,
        pattern=payload.pattern.strip(),
        season=payload.season.strip(),
        occasion=payload.occasion.strip(),
        brand=payload.brand.strip() if payload.brand else None,
        notes=payload.notes.strip() if payload.notes else None,
        original_image_url=payload.original_image_url.strip(),
        cloudinary_public_id=payload.cloudinary_public_id,
        is_favorite=payload.is_favorite,
        is_private=True,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


def get_owned_wardrobe_item(
    db: Session,
    current_user: User,
    item_id: uuid.UUID,
) -> WardrobeItem:
    item = db.get(WardrobeItem, item_id)
    if item is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Wardrobe item not found.",
        )
    ensure_owner(item.user_id, current_user)
    return item


def update_wardrobe_item(
    db: Session,
    current_user: User,
    item_id: uuid.UUID,
    payload: WardrobeItemUpdate,
) -> WardrobeItem:
    item = get_owned_wardrobe_item(db, current_user, item_id)
    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        if isinstance(value, str):
            value = value.strip()
        setattr(item, field, value)

    db.add(item)
    db.commit()
    db.refresh(item)
    return item


def delete_wardrobe_item(
    db: Session,
    current_user: User,
    item_id: uuid.UUID,
) -> None:
    item = get_owned_wardrobe_item(db, current_user, item_id)
    db.delete(item)
    db.commit()
