import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.dependencies import ensure_owner, get_current_user
from app.core.session import get_db
from app.modules.engagement.models import (
    Conversation,
    ConversationParticipant,
    Message,
    Notification,
)
from app.modules.users.models import User

router = APIRouter(tags=["engagement"])


class ConversationCreateRequest(BaseModel):
    recipient_user_id: uuid.UUID


class MessageCreateRequest(BaseModel):
    body: str = Field(min_length=1, max_length=1500)
    attachment_url: str | None = Field(default=None, max_length=1000)


@router.get("/notifications")
def list_notifications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[dict]:
    stmt = (
        select(Notification)
        .where(Notification.recipient_id == current_user.id)
        .order_by(Notification.created_at.desc())
        .limit(50)
    )
    return [
        {
            "id": str(n.id),
            "actor_username": n.actor_username,
            "type": n.type,
            "message": n.message,
            "is_read": n.is_read,
            "created_at": n.created_at.isoformat(),
        }
        for n in db.scalars(stmt).all()
    ]


@router.patch("/notifications/{notification_id}/read")
def mark_notification_read(
    notification_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    notif = db.get(Notification, notification_id)
    if notif is None:
        raise HTTPException(status_code=404, detail="Notification not found.")
    ensure_owner(notif.recipient_id, current_user)
    notif.is_read = True
    db.add(notif)
    db.commit()
    return {"id": str(notif.id), "is_read": True}


@router.get("/conversations")
def list_conversations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[dict]:
    conv_ids = list(
        db.scalars(
            select(ConversationParticipant.conversation_id).where(
                ConversationParticipant.user_id == current_user.id
            )
        ).all()
    )
    return [{"id": str(cid)} for cid in conv_ids]


@router.post("/conversations", status_code=status.HTTP_201_CREATED)
def create_conversation(
    payload: ConversationCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    if db.get(User, payload.recipient_user_id) is None:
        raise HTTPException(status_code=404, detail="Recipient user not found.")
    conv = Conversation()
    db.add(conv)
    db.flush()
    db.add(ConversationParticipant(conversation_id=conv.id, user_id=current_user.id))
    if payload.recipient_user_id != current_user.id:
        db.add(
            ConversationParticipant(
                conversation_id=conv.id, user_id=payload.recipient_user_id
            )
        )
    db.commit()
    return {"id": str(conv.id)}


@router.get("/conversations/{conversation_id}/messages")
def list_messages(
    conversation_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[dict]:
    member = db.scalar(
        select(ConversationParticipant).where(
            ConversationParticipant.conversation_id == conversation_id,
            ConversationParticipant.user_id == current_user.id,
        )
    )
    if member is None:
        raise HTTPException(status_code=403, detail="Not a participant in this conversation.")

    stmt = (
        select(Message)
        .options(selectinload(Message.sender))
        .where(Message.conversation_id == conversation_id)
        .order_by(Message.created_at.asc())
    )
    return [
        {
            "id": str(m.id),
            "sender_id": str(m.sender_id),
            "sender_username": m.sender.username if m.sender else "member",
            "body": m.body,
            "attachment_url": m.attachment_url,
            "created_at": m.created_at.isoformat(),
        }
        for m in db.scalars(stmt).all()
    ]


@router.post("/conversations/{conversation_id}/messages", status_code=status.HTTP_201_CREATED)
def send_message(
    conversation_id: uuid.UUID,
    payload: MessageCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    member = db.scalar(
        select(ConversationParticipant).where(
            ConversationParticipant.conversation_id == conversation_id,
            ConversationParticipant.user_id == current_user.id,
        )
    )
    if member is None:
        raise HTTPException(status_code=403, detail="Not a participant in this conversation.")

    msg = Message(
        conversation_id=conversation_id,
        sender_id=current_user.id,
        body=payload.body.strip(),
        attachment_url=payload.attachment_url,
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return {
        "id": str(msg.id),
        "sender_id": str(msg.sender_id),
        "sender_username": current_user.username,
        "body": msg.body,
        "attachment_url": msg.attachment_url,
        "created_at": msg.created_at.isoformat(),
    }
