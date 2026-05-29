"""Agent configuration API endpoints."""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List

router = APIRouter()


class AgentConfigUpdate(BaseModel):
    llm_url: Optional[str] = None
    api_key: Optional[str] = None
    model_version: Optional[str] = None
    enabled: Optional[bool] = None
    parameters: Optional[Dict[str, Any]] = None


class AgentStatus(BaseModel):
    agent_id: str
    name: str
    enabled: bool
    initialized: bool
    request_count: int
    error_count: int


@router.get("/")
async def list_agents():
    """List all agents and their status."""
    from app.main import get_workflow

    try:
        workflow = await get_workflow()
        status = await workflow.get_agent_status()
        return {"agents": list(status.values())}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{agent_id}")
async def get_agent_config(agent_id: str):
    """Get configuration for a specific agent."""
    from app.main import get_workflow

    try:
        workflow = await get_workflow()
        status = await workflow.get_agent_status()

        if agent_id not in status:
            raise HTTPException(status_code=404, detail=f"Agent {agent_id} not found")

        return status[agent_id]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{agent_id}/config")
async def update_agent_config(agent_id: str, config: AgentConfigUpdate):
    """Update configuration for a specific agent."""
    from app.main import get_workflow

    try:
        workflow = await get_workflow()

        if agent_id not in workflow.agents:
            raise HTTPException(status_code=404, detail=f"Agent {agent_id} not found")

        agent = workflow.agents[agent_id]

        if config.enabled is not None:
            if config.enabled:
                await agent.enable()
            else:
                await agent.disable()

        update_data = config.model_dump(exclude_none=True)
        if update_data:
            await agent.update_config(update_data)

        return {"message": f"Agent {agent_id} config updated", "config": await agent.get_status()}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{agent_id}/toggle")
async def toggle_agent(agent_id: str, enabled: bool = True):
    """Enable or disable an agent."""
    from app.main import get_workflow

    try:
        workflow = await get_workflow()

        if agent_id not in workflow.agents:
            raise HTTPException(status_code=404, detail=f"Agent {agent_id} not found")

        agent = workflow.agents[agent_id]
        if enabled:
            await agent.enable()
        else:
            await agent.disable()

        return {"message": f"Agent {agent_id} {'enabled' if enabled else 'disabled'}"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
