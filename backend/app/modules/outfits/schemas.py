import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.modules.wardrobe.schemas import WardrobeItemPublic


class MixMatchRequest(BaseModel):
    starting_item_id: uuid.UUID
    occasion: str = Field(default="Casual", max_length=48)
    season: str = Field(default="All Season", max_length=32)
    style: str = Field(default="Minimalist", max_length=64)
    color_preference: str = Field(default="Any", max_length=48)
    limit: int = Field(default=4, ge=1, le=8)


class OutfitSlotInput(BaseModel):
    slot: str = Field(min_length=2, max_length=32)
    wardrobe_item_id: uuid.UUID


class OutfitCreateRequest(BaseModel):
    title: str = Field(min_length=2, max_length=140)
    occasion: str = Field(default="Casual", max_length=48)
    season: str = Field(default="All Season", max_length=32)
    style: str = Field(default="Minimalist", max_length=64)
    compatibility_score: float = Field(default=85.0, ge=0.0, le=100.0)
    compatibility_explanation: str = Field(min_length=5, max_length=600)
    items: list[OutfitSlotInput] = Field(min_length=1, max_length=8)


class OutfitSlotPublic(BaseModel):
    slot: str
    item: WardrobeItemPublic


class MixMatchRecommendation(BaseModel):
    title: str
    occasion: str
    season: str
    style: str
    compatibility_score: float
    is_best_match: bool
    compatibility_explanation: str
    items: list[OutfitSlotPublic]


class OutfitPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    title: str
    occasion: str
    season: str
    style: str
    compatibility_score: float
    compatibility_explanation: str
    source: str
    created_at: datetime
    items: list[OutfitSlotPublic]
