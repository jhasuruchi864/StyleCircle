import re
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.dependencies import get_current_user
from app.core.session import get_db
from app.modules.communities.models import (
    Community,
    CommunityDiscussion,
    CommunityMember,
)
from app.modules.users.models import User

router = APIRouter(prefix="/communities", tags=["communities"])


class CommunityCreateRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    description: str = Field(min_length=5, max_length=600)
    category: str = Field(default="Minimal", max_length=48)


class DiscussionCreateRequest(BaseModel):
    title: str = Field(min_length=2, max_length=160)
    body: str = Field(min_length=2, max_length=1500)


@router.get("")
def list_communities(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[dict]:
    groups = list(db.scalars(select(Community).order_by(Community.created_at.desc())).all())
    joined_ids = set(
        db.scalars(
            select(CommunityMember.community_id).where(
                CommunityMember.user_id == current_user.id
            )
        ).all()
    )
    return [
        {
            "id": str(g.id),
            "name": g.name,
            "slug": g.slug,
            "description": g.description,
            "category": g.category,
            "members_count": g.members_count,
            "is_joined": g.id in joined_ids,
        }
        for g in groups
    ]


@router.post("", status_code=status.HTTP_201_CREATED)
def create_community(
    payload: CommunityCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    base_slug = re.sub(r"[^a-z0-9]+", "-", payload.name.lower()).strip("-") or "circle"
    slug = f"{base_slug}-{str(uuid.uuid4())[:6]}"
    group = Community(
        name=payload.name.strip(),
        slug=slug,
        description=payload.description.strip(),
        category=payload.category.strip(),
        members_count=1,
        created_by=current_user.id,
    )
    db.add(group)
    db.flush()
    db.add(CommunityMember(community_id=group.id, user_id=current_user.id))
    db.commit()
    return {
        "id": str(group.id),
        "name": group.name,
        "slug": group.slug,
        "description": group.description,
        "category": group.category,
        "members_count": group.members_count,
        "is_joined": True,
    }


@router.post("/{community_id}/join")
def toggle_join_community(
    community_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    group = db.get(Community, community_id)
    if group is None:
        raise HTTPException(status_code=404, detail="Community not found.")
    existing = db.scalar(
        select(CommunityMember).where(
            CommunityMember.community_id == community_id,
            CommunityMember.user_id == current_user.id,
        )
    )
    if existing is None:
        db.add(CommunityMember(community_id=community_id, user_id=current_user.id))
        group.members_count += 1
        db.add(group)
        db.commit()
        return {"is_joined": True, "members_count": group.members_count}

    db.delete(existing)
    group.members_count = max(0, group.members_count - 1)
    db.add(group)
    db.commit()
    return {"is_joined": False, "members_count": group.members_count}


@router.get("/{community_id}/discussions")
def list_discussions(
    community_id: uuid.UUID,
    db: Session = Depends(get_db),
) -> list[dict]:
    stmt = (
        select(CommunityDiscussion)
        .options(selectinload(CommunityDiscussion.author))
        .where(CommunityDiscussion.community_id == community_id)
        .order_by(CommunityDiscussion.created_at.desc())
    )
    return [
        {
            "id": str(d.id),
            "title": d.title,
            "body": d.body,
            "author_username": d.author.username if d.author else "member",
            "created_at": d.created_at.isoformat(),
        }
        for d in db.scalars(stmt).all()
    ]


@router.post("/{community_id}/discussions", status_code=status.HTTP_201_CREATED)
def create_discussion(
    community_id: uuid.UUID,
    payload: DiscussionCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    if db.get(Community, community_id) is None:
        raise HTTPException(status_code=404, detail="Community not found.")
    disc = CommunityDiscussion(
        community_id=community_id,
        user_id=current_user.id,
        title=payload.title.strip(),
        body=payload.body.strip(),
    )
    db.add(disc)
    db.commit()
    db.refresh(disc)
    return {
        "id": str(disc.id),
        "title": disc.title,
        "body": disc.body,
        "author_username": current_user.username,
        "created_at": disc.created_at.isoformat(),
    }
