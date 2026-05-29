"""Chat API endpoints."""

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from datetime import datetime
import uuid

router = APIRouter()


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000, description="User message")
    session_id: Optional[str] = Field(None, description="Session ID for conversation continuity")
    user_id: Optional[str] = Field(None, description="User identifier")


class ChatResponse(BaseModel):
    response: str
    agent: str
    intent: Optional[str] = None
    confidence: Optional[float] = None
    session_id: str
    timestamp: str
    data: Optional[Dict[str, Any]] = None


# In-memory session store (replace with DB in production)
sessions_store: Dict[str, Dict] = {}


@router.post("/", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Send a message and get a response from the intelligent customer service."""
    from app.main import get_workflow

    try:
        workflow = await get_workflow()

        # Get or create session
        session_id = request.session_id or str(uuid.uuid4())
        if session_id not in sessions_store:
            sessions_store[session_id] = {
                "session_id": session_id,
                "user_id": request.user_id,
                "messages": [],
                "created_at": datetime.now().isoformat()
            }

        # Add user message to history
        sessions_store[session_id]["messages"].append({
            "role": "user",
            "content": request.message,
            "timestamp": datetime.now().isoformat()
        })

        # Invoke workflow
        result = await workflow.invoke(
            user_message=request.message,
            session_id=session_id,
            context={"history": sessions_store[session_id]["messages"][-10:]}
        )

        # Add assistant response to history
        sessions_store[session_id]["messages"].append({
            "role": "assistant",
            "content": result.get("message", ""),
            "agent": result.get("agent", "unknown"),
            "timestamp": datetime.now().isoformat()
        })

        return ChatResponse(
            response=result.get("message", ""),
            agent=result.get("agent", "unknown"),
            intent=result.get("intent"),
            confidence=result.get("confidence"),
            session_id=session_id,
            timestamp=datetime.now().isoformat(),
            data=result.get("data")
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/history/{session_id}")
async def get_chat_history(session_id: str, limit: int = 20):
    """Get chat history for a session."""
    if session_id not in sessions_store:
        raise HTTPException(status_code=404, detail="Session not found")

    messages = sessions_store[session_id]["messages"][-limit:]
    return {"session_id": session_id, "messages": messages, "total": len(sessions_store[session_id]["messages"])}
