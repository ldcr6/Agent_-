"""Chat data models."""

from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime
from enum import Enum


class MessageRole(str, Enum):
    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"


class ChatMessage(BaseModel):
    role: MessageRole
    content: str
    timestamp: datetime = Field(default_factory=datetime.now)
    agent: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    session_id: Optional[str] = None
    user_id: Optional[str] = None
    context: Optional[Dict[str, Any]] = None


class ChatResponse(BaseModel):
    response: str
    agent: str
    intent: Optional[str] = None
    confidence: Optional[float] = None
    session_id: str
    timestamp: str
    data: Optional[Dict[str, Any]] = None


class ProductCategory(str, Enum):
    SCARF = "丝绸围巾"
    SLEEPWEAR = "丝绸睡衣"
    BEDDING = "丝绸床品"
    ACCESSORY = "丝绸配饰"
