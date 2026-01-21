from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional

class MessageCreate(BaseModel):
    room_id: int
    sender: str
    content: str

class MessageRead(BaseModel):
    id: int
    room_id: int
    sender: str
    content: str
    timestamp: datetime

    class Config:
        orm_mode = True

class RoomCreate(BaseModel):
    name: str

class RoomRead(BaseModel):
    id: int
    name: str
    messages: Optional[List[MessageRead]] = []

    class Config:
        orm_mode = True
