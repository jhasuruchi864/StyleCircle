import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


class UserPublic(BaseModel):
    """Public/authenticated user profile representation."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    full_name: str
    username: str
    email: str
    bio: str | None = None
    avatar_url: str | None = None
    interests: list[str] = Field(default_factory=list)
    created_at: datetime

    @field_validator("interests", mode="before")
    @classmethod
    def extract_interest_tags(cls, value: object) -> list[str]:
        if not value:
            return []
        result: list[str] = []
        for item in value:  # type: ignore[union-attr]
            if isinstance(item, str):
                result.append(item)
            elif hasattr(item, "tag"):
                result.append(str(item.tag))
        return result


class UserProfileUpdate(BaseModel):
    """Editable profile fields for the authenticated user."""

    full_name: str | None = Field(default=None, min_length=2, max_length=120)
    bio: str | None = Field(default=None, max_length=400)
    avatar_url: str | None = Field(default=None, max_length=500)

    @field_validator("full_name")
    @classmethod
    def normalize_full_name(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise ValueError("Full name must be at least 2 characters.")
        return cleaned


class InterestsUpdateRequest(BaseModel):
    """Replace the authenticated user's fashion interest tags."""

    interests: list[str] = Field(default_factory=list, max_length=15)

    @field_validator("interests")
    @classmethod
    def normalize_tags(cls, value: list[str]) -> list[str]:
        cleaned: list[str] = []
        seen: set[str] = set()
        for raw in value:
            tag = raw.strip().lower()
            if not tag:
                continue
            if len(tag) > 48:
                raise ValueError("Each interest tag must be 48 characters or fewer.")
            if tag not in seen:
                seen.add(tag)
                cleaned.append(tag)
        return cleaned
