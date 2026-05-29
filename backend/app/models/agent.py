"""Agent configuration model."""

from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from datetime import datetime


class AgentConfig(BaseModel):
    agent_id: str
    name: str
    description: str = ""
    llm_url: Optional[str] = None
    api_key: Optional[str] = None
    model_version: Optional[str] = None
    enabled: bool = True
    parameters: Dict[str, Any] = Field(default_factory=dict)
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)

    def update(self, config: Dict[str, Any]):
        for key, value in config.items():
            if hasattr(self, key):
                setattr(self, key, value)
        self.updated_at = datetime.now()

    def to_dict(self) -> Dict[str, Any]:
        return self.model_dump()
