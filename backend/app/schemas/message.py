from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class MessageBase(BaseModel):
    content: str

class MessageCreate(MessageBase):
    room_id: int       # ✅ must exist
    sender: str        # ✅ must exist

class MessageRead(MessageBase):
    id: int
    sender: str
    room_id: int
    created_at: Optional[datetime] = None  # ✅ matches model
    timestamp: Optional[datetime] = None  # matches model column


    class Config:
        from_attributes = True
