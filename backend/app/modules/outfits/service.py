import uuid

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.dependencies import ensure_owner
from app.modules.outfits.models import Outfit, OutfitItem
from app.modules.outfits.schemas import (
    MixMatchRecommendation,
    MixMatchRequest,
    OutfitCreateRequest,
    OutfitPublic,
    OutfitSlotPublic,
)
from app.modules.users.models import User
from app.modules.wardrobe.models import WardrobeItem
from app.modules.wardrobe.schemas import WardrobeItemPublic
from app.modules.wardrobe.service import get_owned_wardrobe_item

CATEGORY_TO_SLOT: dict[str, str] = {
    "Tops": "top",
    "Shirts": "top",
    "Jeans": "bottom",
    "Trousers": "bottom",
    "Dresses": "dress",
    "Sarees": "dress",
    "Ethnic Wear": "dress",
    "Jackets": "outerwear",
    "Shoes": "footwear",
    "Bags": "bag",
    "Accessories": "accessory",
}

NEUTRAL_COLORS = {
    "ivory",
    "white",
    "black",
    "charcoal",
    "beige",
    "champagne",
    "denim blue",
}


def _slot_for(category: str) -> str:
    return CATEGORY_TO_SLOT.get(category, "accessory")


def _score_combination(
    items: list[tuple[str, WardrobeItem]],
    occasion: str,
    season: str,
    color_preference: str,
) -> tuple[float, str]:
    score = 68.0
    reasons: list[str] = []

    occasion_matches = sum(
        1 for _, item in items if item.occasion.lower() == occasion.lower()
    )
    if occasion_matches > 0:
        score += min(12.0, occasion_matches * 4.0)
        reasons.append(f"aligned for {occasion}")

    season_matches = sum(
        1
        for _, item in items
        if item.season in (season, "All Season")
    )
    if season_matches == len(items):
        score += 6.0

    neutral_count = sum(
        1 for _, item in items if item.primary_color.lower() in NEUTRAL_COLORS
    )
    if neutral_count >= 1:
        score += 8.0
        reasons.append("balanced with neutral tones")

    non_solid_count = sum(
        1 for _, item in items if item.pattern.lower() not in ("solid", "denim")
    )
    if non_solid_count <= 1:
        score += 6.0
        reasons.append("clean pattern harmony")
    else:
        score -= 5.0

    if color_preference != "Any" and any(
        item.primary_color.lower() == color_preference.lower()
        for _, item in items
    ):
        score += 4.0
        reasons.append(f"features {color_preference}")

    bounded = round(max(40.0, min(99.0, score)), 1)
    explanation = (
        f"Styled from {len(items)} uploaded wardrobe pieces"
        + (f" ({', '.join(reasons)})." if reasons else ".")
    )
    return bounded, explanation


def generate_mix_match(
    db: Session,
    current_user: User,
    payload: MixMatchRequest,
) -> list[MixMatchRecommendation]:
    starting_item = get_owned_wardrobe_item(
        db, current_user, payload.starting_item_id
    )
    all_items = list(
        db.scalars(
            select(WardrobeItem).where(WardrobeItem.user_id == current_user.id)
        ).all()
    )

    start_slot = _slot_for(starting_item.category)

    def pool(slot: str) -> list[WardrobeItem]:
        return [
            item
            for item in all_items
            if item.id != starting_item.id and _slot_for(item.category) == slot
        ]

    tops = pool("top")
    bottoms = pool("bottom")
    outerwear = pool("outerwear")
    footwear = pool("footwear")
    bags = pool("bag")

    candidates: list[MixMatchRecommendation] = []
    seen_signatures: set[tuple[uuid.UUID, ...]] = set()

    max_variants = max(1, min(payload.limit, max(len(tops), len(bottoms), len(footwear), 2)))

    for idx in range(max_variants):
        combo: list[tuple[str, WardrobeItem]] = [(start_slot, starting_item)]

        if start_slot == "top" and bottoms:
            combo.append(("bottom", bottoms[idx % len(bottoms)]))
        elif start_slot == "bottom" and tops:
            combo.append(("top", tops[idx % len(tops)]))
        elif start_slot not in ("dress", "top", "bottom"):
            if tops:
                combo.append(("top", tops[idx % len(tops)]))
            if bottoms:
                combo.append(("bottom", bottoms[idx % len(bottoms)]))

        if start_slot != "outerwear" and outerwear:
            combo.append(("outerwear", outerwear[idx % len(outerwear)]))
        if start_slot != "footwear" and footwear:
            combo.append(("footwear", footwear[idx % len(footwear)]))
        if start_slot != "bag" and bags:
            combo.append(("bag", bags[idx % len(bags)]))

        sig = tuple(sorted(item.id for _, item in combo))
        if sig in seen_signatures:
            continue
        seen_signatures.add(sig)

        score, explanation = _score_combination(
            combo,
            payload.occasion,
            payload.season,
            payload.color_preference,
        )

        candidates.append(
            MixMatchRecommendation(
                title=f"{payload.occasion} Look {len(candidates) + 1}",
                occasion=payload.occasion,
                season=payload.season,
                style=payload.style,
                compatibility_score=score,
                is_best_match=False,
                compatibility_explanation=explanation,
                items=[
                    OutfitSlotPublic(
                        slot=slot,
                        item=WardrobeItemPublic.model_validate(item),
                    )
                    for slot, item in combo
                ],
            )
        )

    candidates.sort(key=lambda c: c.compatibility_score, reverse=True)
    if candidates:
        candidates[0].is_best_match = True
    return candidates[: payload.limit]


def _to_outfit_public(outfit: Outfit) -> OutfitPublic:
    return OutfitPublic(
        id=outfit.id,
        user_id=outfit.user_id,
        title=outfit.title,
        occasion=outfit.occasion,
        season=outfit.season,
        style=outfit.style,
        compatibility_score=outfit.compatibility_score,
        compatibility_explanation=outfit.compatibility_explanation,
        source=outfit.source,
        created_at=outfit.created_at,
        items=[
            OutfitSlotPublic(
                slot=oi.slot,
                item=WardrobeItemPublic.model_validate(oi.wardrobe_item),
            )
            for oi in outfit.items
            if oi.wardrobe_item is not None
        ],
    )


def save_user_outfit(
    db: Session,
    current_user: User,
    payload: OutfitCreateRequest,
) -> OutfitPublic:
    # Verify ownership of every referenced wardrobe item
    for entry in payload.items:
        get_owned_wardrobe_item(db, current_user, entry.wardrobe_item_id)

    outfit = Outfit(
        user_id=current_user.id,
        title=payload.title.strip(),
        occasion=payload.occasion.strip(),
        season=payload.season.strip(),
        style=payload.style.strip(),
        compatibility_score=payload.compatibility_score,
        compatibility_explanation=payload.compatibility_explanation.strip(),
        source="mix_match",
    )
    db.add(outfit)
    db.flush()

    for idx, entry in enumerate(payload.items):
        db.add(
            OutfitItem(
                outfit_id=outfit.id,
                wardrobe_item_id=entry.wardrobe_item_id,
                slot=entry.slot.strip(),
                display_order=idx,
            )
        )

    db.commit()
    loaded = db.scalar(
        select(Outfit)
        .options(selectinload(Outfit.items).selectinload(OutfitItem.wardrobe_item))
        .where(Outfit.id == outfit.id)
    )
    return _to_outfit_public(loaded or outfit)


def list_user_outfits(db: Session, user_id: uuid.UUID) -> list[OutfitPublic]:
    stmt = (
        select(Outfit)
        .options(selectinload(Outfit.items).selectinload(OutfitItem.wardrobe_item))
        .where(Outfit.user_id == user_id)
        .order_by(Outfit.created_at.desc())
    )
    return [_to_outfit_public(o) for o in db.scalars(stmt).all()]


def delete_user_outfit(
    db: Session,
    current_user: User,
    outfit_id: uuid.UUID,
) -> None:
    outfit = db.get(Outfit, outfit_id)
    if outfit is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Outfit not found.",
        )
    ensure_owner(outfit.user_id, current_user)
    db.delete(outfit)
    db.commit()
