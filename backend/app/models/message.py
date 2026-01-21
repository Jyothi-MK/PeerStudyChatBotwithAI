from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.session import Base

class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)
    room_id = Column(Integer, ForeignKey("rooms.id"))
    sender = Column(String)  # student name or "AI"
    content = Column(String)
    timestamp = Column(DateTime, default=datetime.utcnow)  # <-- use timestamp

    room = relationship("Room", back_populates="messages")
