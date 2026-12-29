import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.dependencies import ensure_owner, get_current_user
from app.core.session import get_db
from app.modules.social.models import (
    Post,
    PostComment,
    PostLike,
    SavedPost,
    UserFollow,
)
from app.modules.social.schemas import (
    CommentCreateRequest,
    CommentPublic,
    PostCreateRequest,
    PostPublic,
)
from app.modules.users.models import User

router = APIRouter(tags=["social"])


def _to_post_public(
    db: Session,
    post: Post,
    current_user_id: uuid.UUID,
) -> PostPublic:
    liked = (
        db.scalar(
            select(PostLike).where(
                PostLike.post_id == post.id,
                PostLike.user_id == current_user_id,
            )
        )
        is not None
    )
    saved = (
        db.scalar(
            select(SavedPost).where(
                SavedPost.post_id == post.id,
                SavedPost.user_id == current_user_id,
            )
        )
        is not None
    )
    tags = [t for t in post.hashtags_csv.split(",") if t]
    return PostPublic(
        id=post.id,
        user_id=post.user_id,
        author_username=post.author.username if post.author else "member",
        author_full_name=post.author.full_name if post.author else "Member",
        caption=post.caption,
        image_url=post.image_url,
        category=post.category,
        occasion=post.occasion,
        hashtags=tags,
        visibility=post.visibility,
        allow_comments=post.allow_comments,
        like_count=post.like_count,
        comment_count=post.comment_count,
        is_liked=liked,
        is_saved=saved,
        created_at=post.created_at,
    )


@router.get("/feed", response_model=list[PostPublic])
def get_feed(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[PostPublic]:
    stmt = (
        select(Post)
        .options(selectinload(Post.author))
        .where(Post.visibility == "public")
        .order_by(Post.created_at.desc())
        .limit(50)
    )
    return [_to_post_public(db, p, current_user.id) for p in db.scalars(stmt).all()]


@router.post("/posts", response_model=PostPublic, status_code=status.HTTP_201_CREATED)
def create_post(
    payload: PostCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PostPublic:
    cleaned_tags = [t.strip() for t in payload.hashtags if t.strip()]
    post = Post(
        user_id=current_user.id,
        caption=payload.caption.strip(),
        image_url=payload.image_url,
        category=payload.category.strip(),
        occasion=payload.occasion.strip(),
        hashtags_csv=",".join(cleaned_tags),
        visibility=payload.visibility,
        allow_comments=payload.allow_comments,
    )
    db.add(post)
    db.commit()
    loaded = db.scalar(
        select(Post).options(selectinload(Post.author)).where(Post.id == post.id)
    )
    return _to_post_public(db, loaded or post, current_user.id)


@router.delete("/posts/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_post(
    post_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    post = db.get(Post, post_id)
    if post is None:
        raise HTTPException(status_code=404, detail="Post not found.")
    ensure_owner(post.user_id, current_user)
    db.delete(post)
    db.commit()


@router.post("/posts/{post_id}/like")
def like_post(
    post_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, int | bool]:
    post = db.get(Post, post_id)
    if post is None:
        raise HTTPException(status_code=404, detail="Post not found.")
    existing = db.scalar(
        select(PostLike).where(
            PostLike.post_id == post_id, PostLike.user_id == current_user.id
        )
    )
    if existing is None:
        db.add(PostLike(post_id=post_id, user_id=current_user.id))
        post.like_count += 1
        db.add(post)
        db.commit()
    return {"liked": True, "like_count": post.like_count}


@router.delete("/posts/{post_id}/like")
def unlike_post(
    post_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, int | bool]:
    post = db.get(Post, post_id)
    if post is None:
        raise HTTPException(status_code=404, detail="Post not found.")
    existing = db.scalar(
        select(PostLike).where(
            PostLike.post_id == post_id, PostLike.user_id == current_user.id
        )
    )
    if existing is not None:
        db.delete(existing)
        post.like_count = max(0, post.like_count - 1)
        db.add(post)
        db.commit()
    return {"liked": False, "like_count": post.like_count}


@router.post("/posts/{post_id}/save")
def toggle_save_post(
    post_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, bool]:
    post = db.get(Post, post_id)
    if post is None:
        raise HTTPException(status_code=404, detail="Post not found.")
    existing = db.scalar(
        select(SavedPost).where(
            SavedPost.post_id == post_id, SavedPost.user_id == current_user.id
        )
    )
    if existing is None:
        db.add(SavedPost(post_id=post_id, user_id=current_user.id))
        db.commit()
        return {"saved": True}
    db.delete(existing)
    db.commit()
    return {"saved": False}


@router.get("/posts/{post_id}/comments", response_model=list[CommentPublic])
def list_comments(
    post_id: uuid.UUID,
    db: Session = Depends(get_db),
) -> list[CommentPublic]:
    stmt = (
        select(PostComment)
        .options(selectinload(PostComment.author))
        .where(PostComment.post_id == post_id)
        .order_by(PostComment.created_at.asc())
    )
    return [
        CommentPublic(
            id=c.id,
            post_id=c.post_id,
            user_id=c.user_id,
            author_username=c.author.username if c.author else "member",
            body=c.body,
            created_at=c.created_at,
        )
        for c in db.scalars(stmt).all()
    ]


@router.post(
    "/posts/{post_id}/comments",
    response_model=CommentPublic,
    status_code=status.HTTP_201_CREATED,
)
def add_comment(
    post_id: uuid.UUID,
    payload: CommentCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CommentPublic:
    post = db.get(Post, post_id)
    if post is None:
        raise HTTPException(status_code=404, detail="Post not found.")
    comment = PostComment(
        post_id=post_id,
        user_id=current_user.id,
        body=payload.body.strip(),
    )
    post.comment_count += 1
    db.add(comment)
    db.add(post)
    db.commit()
    db.refresh(comment)
    return CommentPublic(
        id=comment.id,
        post_id=comment.post_id,
        user_id=comment.user_id,
        author_username=current_user.username,
        body=comment.body,
        created_at=comment.created_at,
    )


@router.post("/users/{target_user_id}/follow")
def follow_user(
    target_user_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, bool]:
    if target_user_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot follow yourself.")
    if db.get(User, target_user_id) is None:
        raise HTTPException(status_code=404, detail="User not found.")
    existing = db.scalar(
        select(UserFollow).where(
            UserFollow.follower_id == current_user.id,
            UserFollow.following_id == target_user_id,
        )
    )
    if existing is None:
        db.add(UserFollow(follower_id=current_user.id, following_id=target_user_id))
        db.commit()
    return {"following": True}


@router.delete("/users/{target_user_id}/follow")
def unfollow_user(
    target_user_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, bool]:
    existing = db.scalar(
        select(UserFollow).where(
            UserFollow.follower_id == current_user.id,
            UserFollow.following_id == target_user_id,
        )
    )
    if existing is not None:
        db.delete(existing)
        db.commit()
    return {"following": False}
