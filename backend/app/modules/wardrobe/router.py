import uuid

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.session import get_db
from app.core.storage import generate_cloudinary_signature
from app.modules.users.models import User
from app.modules.wardrobe.schemas import (
    WardrobeItemCreate,
    WardrobeItemPublic,
    WardrobeItemUpdate,
)
from app.modules.wardrobe.service import (
    create_wardrobe_item,
    delete_wardrobe_item,
    get_owned_wardrobe_item,
    list_user_wardrobe,
    update_wardrobe_item,
)

router = APIRouter(prefix="/wardrobe", tags=["wardrobe"])
media_router = APIRouter(prefix="/media", tags=["media"])


@media_router.post("/upload-signature")
def get_upload_signature(
    _current_user: User = Depends(get_current_user),
) -> dict[str, str | int]:
    """Issue a signed Cloudinary upload payload for authenticated users."""
    return generate_cloudinary_signature()


@router.get("", response_model=list[WardrobeItemPublic])
def list_items(
    category: str | None = Query(default=None),
    search: str | None = Query(default=None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[WardrobeItemPublic]:
    return [
        WardrobeItemPublic.model_validate(item)
        for item in list_user_wardrobe(db, current_user.id, category, search)
    ]


@router.post(
    "",
    response_model=WardrobeItemPublic,
    status_code=status.HTTP_201_CREATED,
)
def create_item(
    payload: WardrobeItemCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> WardrobeItemPublic:
    item = create_wardrobe_item(db, current_user.id, payload)
    return WardrobeItemPublic.model_validate(item)


@router.get("/{item_id}", response_model=WardrobeItemPublic)
def get_item(
    item_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> WardrobeItemPublic:
    item = get_owned_wardrobe_item(db, current_user, item_id)
    return WardrobeItemPublic.model_validate(item)


@router.patch("/{item_id}", response_model=WardrobeItemPublic)
def patch_item(
    item_id: uuid.UUID,
    payload: WardrobeItemUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> WardrobeItemPublic:
    item = update_wardrobe_item(db, current_user, item_id, payload)
    return WardrobeItemPublic.model_validate(item)


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_item(
    item_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    delete_wardrobe_item(db, current_user, item_id)
