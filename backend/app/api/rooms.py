from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.room import Room
from app.schemas.room import RoomRead

# Router with prefix and tags for Swagger
router = APIRouter(
    prefix="/rooms",
    tags=["rooms"]
)


# -------------------------------
# POST /rooms/ → Create a new room
# -------------------------------
@router.post("/", response_model=RoomRead)
def create_room(db: Session = Depends(get_db)):
    """
    Create a new chat room.
    Returns the created room's ID.
    """
    room = Room()
    db.add(room)
    db.commit()
    db.refresh(room)
    return room


# -------------------------------
# GET /rooms/ → List all rooms
# -------------------------------
@router.get("/", response_model=List[RoomRead])
def get_rooms(db: Session = Depends(get_db)):
    """
    List all existing rooms.
    """
    rooms = db.query(Room).all()
    return rooms
