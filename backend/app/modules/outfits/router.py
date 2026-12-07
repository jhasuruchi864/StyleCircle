import uuid

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.session import get_db
from app.modules.outfits.schemas import (
    MixMatchRecommendation,
    MixMatchRequest,
    OutfitCreateRequest,
    OutfitPublic,
)
from app.modules.outfits.service import (
    delete_user_outfit,
    generate_mix_match,
    list_user_outfits,
    save_user_outfit,
)
from app.modules.users.models import User

ai_router = APIRouter(prefix="/ai", tags=["ai"])
outfits_router = APIRouter(prefix="/outfits", tags=["outfits"])


@ai_router.post("/mix-match", response_model=list[MixMatchRecommendation])
def mix_match(
    payload: MixMatchRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[MixMatchRecommendation]:
    """Generate ranked outfit combinations from the user's real wardrobe items."""
    return generate_mix_match(db, current_user, payload)


@outfits_router.get("", response_model=list[OutfitPublic])
def get_outfits(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[OutfitPublic]:
    return list_user_outfits(db, current_user.id)


@outfits_router.post(
    "",
    response_model=OutfitPublic,
    status_code=status.HTTP_201_CREATED,
)
def create_outfit(
    payload: OutfitCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> OutfitPublic:
    return save_user_outfit(db, current_user, payload)


@outfits_router.delete("/{outfit_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_outfit(
    outfit_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    delete_user_outfit(db, current_user, outfit_id)
