"""Base agent class for all intelligent agents."""

from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
from datetime import datetime
import logging

logger = logging.getLogger(__name__)


class BaseAgent(ABC):
    """Abstract base class for all intelligent agents."""
    
    def __init__(self, agent_id: str, name: str, description: str = "", config: Dict[str, Any] = None):
        """Initialize the base agent."""
        self.agent_id = agent_id
        self.name = name
        self.description = description
        self.config = config or {}
        self.enabled: bool = True
        self.initialized: bool = False
        self.created_at: datetime = datetime.now()
        self.last_used: Optional[datetime] = None
        self.request_count: int = 0
        self.error_count: int = 0
        
        # Agent-specific initialization
        self._initialize()
        
        logger.info(f"Agent '{self.name}' ({self.agent_id}) initialized.")
    
    def _initialize(self):
        """Agent-specific initialization logic. Override in subclasses."""
        self.initialized = True
    
    @abstractmethod
    async def process(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Process input data and return results."""
        pass
    
    async def update_config(self, new_config: Dict[str, Any]):
        """Update agent configuration."""
        self.config.update(new_config)
        logger.info(f"Agent '{self.name}' config updated.")
    
    async def get_status(self) -> Dict[str, Any]:
        """Get agent status information."""
        return {
            "agent_id": self.agent_id,
            "name": self.name,
            "description": self.description,
            "enabled": self.enabled,
            "initialized": self.initialized,
            "created_at": self.created_at.isoformat(),
            "last_used": self.last_used.isoformat() if self.last_used else None,
            "request_count": self.request_count,
            "error_count": self.error_count,
            "config": self.config
        }
    
    async def enable(self):
        """Enable the agent."""
        self.enabled = True
        logger.info(f"Agent '{self.name}' enabled.")
    
    async def disable(self):
        """Disable the agent."""
        self.enabled = False
        logger.info(f"Agent '{self.name}' disabled.")
    
    def _update_usage_stats(self, success: bool = True):
        """Update usage statistics."""
        self.last_used = datetime.now()
        self.request_count += 1
        if not success:
            self.error_count += 1
    
    def _validate_input(self, input_data: Dict[str, Any], required_keys: list = None) -> bool:
        """Validate input data."""
        if required_keys:
            for key in required_keys:
                if key not in input_data:
                    logger.error(f"Missing required key '{key}' in input data.")
                    return False
        return True
    
    async def cleanup(self):
        """Cleanup resources. Override in subclasses if needed."""
        pass