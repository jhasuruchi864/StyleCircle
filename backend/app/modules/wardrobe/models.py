import uuid
from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, ForeignKey, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class WardrobeItem(Base):
    """User-owned real clothing item stored privately by default."""

    __tablename__ = "wardrobe_items"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )
    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    category: Mapped[str] = mapped_column(String(48), nullable=False, index=True)
    sub_category: Mapped[str | None] = mapped_column(String(64), nullable=True)
    primary_color: Mapped[str] = mapped_column(String(48), nullable=False)
    secondary_color: Mapped[str | None] = mapped_column(String(48), nullable=True)
    pattern: Mapped[str] = mapped_column(String(48), nullable=False, default="Solid")
    season: Mapped[str] = mapped_column(String(32), nullable=False, default="All Season")
    occasion: Mapped[str] = mapped_column(String(48), nullable=False, default="Casual")
    brand: Mapped[str | None] = mapped_column(String(80), nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    original_image_url: Mapped[str] = mapped_column(String(1000), nullable=False)
    cloudinary_public_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    is_favorite: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    is_private: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=utc_now,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=utc_now,
        onupdate=utc_now,
    )
