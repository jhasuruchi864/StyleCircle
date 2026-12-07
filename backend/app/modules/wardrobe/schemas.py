import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class WardrobeItemCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    category: str = Field(min_length=2, max_length=48)
    sub_category: str | None = Field(default=None, max_length=64)
    primary_color: str = Field(min_length=2, max_length=48)
    secondary_color: str | None = Field(default=None, max_length=48)
    pattern: str = Field(default="Solid", max_length=48)
    season: str = Field(default="All Season", max_length=32)
    occasion: str = Field(default="Casual", max_length=48)
    brand: str | None = Field(default=None, max_length=80)
    notes: str | None = Field(default=None, max_length=500)
    original_image_url: str = Field(min_length=5, max_length=1000)
    cloudinary_public_id: str | None = Field(default=None, max_length=255)
    is_favorite: bool = False


class WardrobeItemUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=120)
    category: str | None = Field(default=None, min_length=2, max_length=48)
    sub_category: str | None = Field(default=None, max_length=64)
    primary_color: str | None = Field(default=None, min_length=2, max_length=48)
    secondary_color: str | None = Field(default=None, max_length=48)
    pattern: str | None = Field(default=None, max_length=48)
    season: str | None = Field(default=None, max_length=32)
    occasion: str | None = Field(default=None, max_length=48)
    brand: str | None = Field(default=None, max_length=80)
    notes: str | None = Field(default=None, max_length=500)
    original_image_url: str | None = Field(default=None, min_length=5, max_length=1000)
    cloudinary_public_id: str | None = Field(default=None, max_length=255)
    is_favorite: bool | None = None


class WardrobeItemPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    name: str
    category: str
    sub_category: str | None = None
    primary_color: str
    secondary_color: str | None = None
    pattern: str
    season: str
    occasion: str
    brand: str | None = None
    notes: str | None = None
    original_image_url: str
    cloudinary_public_id: str | None = None
    is_favorite: bool
    is_private: bool
    created_at: datetime
    updated_at: datetime
