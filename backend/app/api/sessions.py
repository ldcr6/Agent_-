"""Session management API endpoints."""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime
import uuid

router = APIRouter()

# Reuse the same store from chat.py
from app.api.chat import sessions_store


class SessionCreate(BaseModel):
    user_id: Optional[str] = None


@router.post("/")
async def create_session(request: SessionCreate):
    """Create a new chat session."""
    session_id = str(uuid.uuid4())
    sessions_store[session_id] = {
        "session_id": session_id,
        "user_id": request.user_id,
        "messages": [],
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat()
    }
    return {"session_id": session_id, "created_at": sessions_store[session_id]["created_at"]}


@router.get("/{session_id}")
async def get_session(session_id: str):
    """Get session details."""
    if session_id not in sessions_store:
        raise HTTPException(status_code=404, detail="Session not found")
    return sessions_store[session_id]


@router.delete("/{session_id}")
async def delete_session(session_id: str):
    """Delete a session."""
    if session_id not in sessions_store:
        raise HTTPException(status_code=404, detail="Session not found")
    del sessions_store[session_id]
    return {"message": f"Session {session_id} deleted"}


@router.get("/")
async def list_sessions(limit: int = 50):
    """List all sessions."""
    sessions = list(sessions_store.values())[-limit:]
    return {"sessions": sessions, "total": len(sessions_store)}


@router.get("/{session_id}/messages")
async def get_session_messages(session_id: str, limit: int = 50):
    """Get messages for a session."""
    if session_id not in sessions_store:
        raise HTTPException(status_code=404, detail="Session not found")
    messages = sessions_store[session_id]["messages"][-limit:]
    return {"session_id": session_id, "messages": messages}
