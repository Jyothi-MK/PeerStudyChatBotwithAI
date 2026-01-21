from pydantic import BaseModel

class RoomRead(BaseModel):
    id: int

    class Config:
        from_attributes = True  # allows returning SQLAlchemy ORM objects
