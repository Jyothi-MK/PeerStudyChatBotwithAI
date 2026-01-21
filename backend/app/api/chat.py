from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from app.core.database import get_db
from app.schemas.message import MessageCreate, MessageRead
from app.services.ai_service import generate_ai_response
from app.models.room import Room
from app.models.message import Message

router = APIRouter()


# -------------------------------
# Optional: AI moderation function
# -------------------------------
def moderate_message(content: str) -> bool:
    banned_words = ["badword1", "badword2"]  # add more as needed
    return any(word.lower() in content.lower() for word in banned_words)


# -------------------------------
# POST a new message (student + optional AI)
# -------------------------------
@router.post("/messages", response_model=List[MessageRead])
def post_message(message: MessageCreate, db: Session = Depends(get_db)):
    """
    Save student message and optionally generate AI response if message starts with /ai.
    Returns both student and AI messages together.
    """
    # 1️⃣ Check if room exists
    room = db.query(Room).filter(Room.id == message.room_id).first()
    if not room:
        raise HTTPException(status_code=404, detail="Room not found")

    # 1.5️⃣ Moderate student message
    if moderate_message(message.content):
        raise HTTPException(status_code=400, detail="Message contains inappropriate content.")

    # 2️⃣ Save student message
    student_message = Message(
        room_id=message.room_id,
        sender=message.sender,
        content=message.content,
        timestamp=datetime.utcnow()
    )
    db.add(student_message)
    db.commit()
    db.refresh(student_message)

    messages_to_return = [student_message]

    # 3️⃣ Generate AI response only if triggered
    if message.sender != "AI" and message.content.strip().startswith("/ai"):
        # Remove "/ai" prefix for AI processing
        content_for_ai = message.content.strip()[3:].strip()

        # Fetch previous messages for context
        previous_messages = [
            msg.content
            for msg in db.query(Message)
                         .filter(Message.room_id == message.room_id)
                         .order_by(Message.id)
                         .all()
        ]

        # Generate AI response
        ai_content = generate_ai_response(
            content_for_ai,
            message.room_id,
            previous_messages
        )

        # Save AI message
        ai_message = Message(
            room_id=message.room_id,
            sender="AI",
            content=ai_content,
            timestamp=datetime.utcnow()
        )
        db.add(ai_message)
        db.commit()
        db.refresh(ai_message)

        messages_to_return.append(ai_message)

    # 4️⃣ Return all messages (student + AI if any)
    return messages_to_return


# -------------------------------
# GET messages by room
# -------------------------------
@router.get("/messages", response_model=List[MessageRead])
def get_messages(room_id: int, db: Session = Depends(get_db)):
    """
    Fetch all messages for a room, ordered by ID.
    """
    messages = (
        db.query(Message)
        .filter(Message.room_id == room_id)
        .order_by(Message.id)
        .all()
    )
    return messages
