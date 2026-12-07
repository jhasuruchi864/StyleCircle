"""Wardrobe items and outfits tables.

Revision ID: 20261206_0002
Revises: 20261203_0001
Create Date: 2026-12-06

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "20261206_0002"
down_revision: Union[str, Sequence[str], None] = "20261203_0001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "wardrobe_items",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("user_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("category", sa.String(length=48), nullable=False),
        sa.Column("sub_category", sa.String(length=64), nullable=True),
        sa.Column("primary_color", sa.String(length=48), nullable=False),
        sa.Column("secondary_color", sa.String(length=48), nullable=True),
        sa.Column("pattern", sa.String(length=48), nullable=False),
        sa.Column("season", sa.String(length=32), nullable=False),
        sa.Column("occasion", sa.String(length=48), nullable=False),
        sa.Column("brand", sa.String(length=80), nullable=True),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column("original_image_url", sa.String(length=1000), nullable=False),
        sa.Column("cloudinary_public_id", sa.String(length=255), nullable=True),
        sa.Column("is_favorite", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("is_private", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_wardrobe_items_user_id", "wardrobe_items", ["user_id"], unique=False)
    op.create_index("ix_wardrobe_items_category", "wardrobe_items", ["category"], unique=False)

    op.create_table(
        "outfits",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("user_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("title", sa.String(length=140), nullable=False),
        sa.Column("occasion", sa.String(length=48), nullable=False),
        sa.Column("season", sa.String(length=32), nullable=False),
        sa.Column("style", sa.String(length=64), nullable=False),
        sa.Column("compatibility_score", sa.Float(), nullable=False),
        sa.Column("compatibility_explanation", sa.Text(), nullable=False),
        sa.Column("source", sa.String(length=32), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_outfits_user_id", "outfits", ["user_id"], unique=False)

    op.create_table(
        "outfit_items",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("outfit_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("wardrobe_item_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("slot", sa.String(length=32), nullable=False),
        sa.Column("display_order", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["outfit_id"], ["outfits.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["wardrobe_item_id"], ["wardrobe_items.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_outfit_items_outfit_id", "outfit_items", ["outfit_id"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_outfit_items_outfit_id", table_name="outfit_items")
    op.drop_table("outfit_items")
    op.drop_index("ix_outfits_user_id", table_name="outfits")
    op.drop_table("outfits")
    op.drop_index("ix_wardrobe_items_category", table_name="wardrobe_items")
    op.drop_index("ix_wardrobe_items_user_id", table_name="wardrobe_items")
    op.drop_table("wardrobe_items")
