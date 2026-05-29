"""Session model."""

from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime


class Message(BaseModel):
    role: str
    content: str
    timestamp: datetime = Field(default_factory=datetime.now)
    agent: Optional[str] = None


class Session(BaseModel):
    session_id: str
    user_id: Optional[str] = None
    messages: List[Message] = Field(default_factory=list)
    context: Dict[str, Any] = Field(default_factory=dict)
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)

    def add_message(self, role: str, content: str, agent: str = None):
        self.messages.append(Message(role=role, content=content, agent=agent))
        self.updated_at = datetime.now()

    def get_history(self, limit: int = 20) -> List[Message]:
        return self.messages[-limit:]
