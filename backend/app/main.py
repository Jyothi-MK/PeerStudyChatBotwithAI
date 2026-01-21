from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.health import router as health_router
from app.api.students import router as student_router
from app.api.chat import router as chat_router
from app.api.rooms import router as room_router

# -----------------------------
# Database initialization
# -----------------------------
from app.db.session import Base, engine
from app.models import room, message  # ensure models are registered

Base.metadata.create_all(bind=engine)

# -----------------------------
# Create FastAPI app
# -----------------------------
app = FastAPI(
    title="AI-Guided Student Interaction Platform",
    version="0.1.0"
)

# -----------------------------
# Enable CORS (Frontend access)
# -----------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------------------
# Include routers
# -----------------------------
app.include_router(health_router)
app.include_router(student_router, prefix="/students", tags=["students"])
app.include_router(chat_router)
app.include_router(room_router)

# -----------------------------
# Root endpoint
# -----------------------------
@app.get("/")
def root():
    return {"message": "Backend is running!"}
