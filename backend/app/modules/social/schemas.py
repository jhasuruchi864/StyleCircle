import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class PostCreateRequest(BaseModel):
    caption: str = Field(min_length=1, max_length=1000)
    image_url: str | None = Field(default=None, max_length=1000)
    category: str = Field(default="Minimal", max_length=48)
    occasion: str = Field(default="Casual", max_length=48)
    hashtags: list[str] = Field(default_factory=list, max_length=15)
    visibility: str = Field(default="public", max_length=24)
    allow_comments: bool = True


class PostPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    author_username: str
    author_full_name: str
    caption: str
    image_url: str | None = None
    category: str
    occasion: str
    hashtags: list[str]
    visibility: str
    allow_comments: bool
    like_count: int
    comment_count: int
    is_liked: bool
    is_saved: bool
    created_at: datetime


class CommentCreateRequest(BaseModel):
    body: str = Field(min_length=1, max_length=500)


class CommentPublic(BaseModel):
    id: uuid.UUID
    post_id: uuid.UUID
    user_id: uuid.UUID
    author_username: str
    body: str
    created_at: datetime
