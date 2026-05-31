"""LangGraph workflow orchestration for multi-agent system."""

from typing import Dict, Any, Optional, TypedDict, Annotated
from langgraph.graph import StateGraph, END
import logging
from datetime import datetime

from app.agents.intent_recognition_agent import IntentRecognitionAgent
from app.agents.product_recommendation_agent import ProductRecommendationAgent
from app.agents.order_inquiry_agent import OrderInquiryAgent
from app.agents.after_sales_agent import AfterSalesAgent
from app.agents.dialogue_management_agent import DialogueManagementAgent

logger = logging.getLogger(__name__)


class AgentState(TypedDict):
    user_message: str
    session_id: str
    context: Dict[str, Any]
    intent: Optional[str]
    confidence: float
    response: Optional[str]
    agent_results: Dict[str, Any]
    current_agent: Optional[str]
    error: Optional[str]


class LangGraphWorkflow:
    """Main LangGraph workflow orchestrator for multi-agent system."""

    def __init__(self):
        self.graph = None
        self.agents: Dict[str, Any] = {}
        self.initialized: bool = False

    async def initialize(self):
        try:
            logger.info("Initializing LangGraph workflow...")
            await self._initialize_agents()
            self._build_graph()
            self.initialized = True
            logger.info("LangGraph workflow initialized successfully.")
        except Exception as e:
            logger.error(f"Failed to initialize LangGraph workflow: {e}")
            raise

    async def _initialize_agents(self):
        default_config = {
            "llm_url": "http://localhost:11434/v1",
            "api_key": "local",
            "model_version": "qwen2.5:7b"
        }
        self.agents["intent_recognition"] = IntentRecognitionAgent(config={**default_config})
        self.agents["product_recommendation"] = ProductRecommendationAgent(config={**default_config})
        self.agents["order_inquiry"] = OrderInquiryAgent(config={**default_config})
        self.agents["after_sales"] = AfterSalesAgent(config={**default_config})
        self.agents["dialogue_management"] = DialogueManagementAgent(config={**default_config})
        logger.info(f"Initialized {len(self.agents)} agents.")

    def _build_graph(self):
        workflow = StateGraph(AgentState)

        workflow.add_node("intent_recognition", self._intent_node)
        workflow.add_node("product_recommendation", self._product_node)
        workflow.add_node("order_inquiry", self._order_node)
        workflow.add_node("after_sales", self._aftersales_node)
        workflow.add_node("dialogue_management", self._dialogue_node)

        workflow.set_entry_point("intent_recognition")

        workflow.add_conditional_edges(
            "intent_recognition",
            self._route,
            {
                "product_inquiry": "product_recommendation",
                "product_recommendation": "product_recommendation",
                "order_query": "order_inquiry",
                "order_status": "order_inquiry",
                "after_sales": "after_sales",
                "return_request": "after_sales",
                "complaint": "after_sales",
                "general_inquiry": "dialogue_management",
                "greeting": "dialogue_management",
                "farewell": "dialogue_management",
            }
        )

        workflow.add_edge("product_recommendation", END)
        workflow.add_edge("order_inquiry", END)
        workflow.add_edge("after_sales", END)
        workflow.add_edge("dialogue_management", END)

        self.graph = workflow.compile()
        logger.info("LangGraph workflow built successfully.")

    async def _intent_node(self, state: AgentState) -> AgentState:
        agent = self.agents["intent_recognition"]
        result = await agent.process({"message": state["user_message"], "context": state.get("context", {})})
        state["intent"] = result.get("intent", "general_inquiry")
        state["confidence"] = result.get("confidence", 0.0)
        state["agent_results"]["intent_recognition"] = result
        state["current_agent"] = "intent_recognition"
        logger.info(f"Intent: {state['intent']} (confidence: {state['confidence']})")
        return state

    async def _product_node(self, state: AgentState) -> AgentState:
        agent = self.agents["product_recommendation"]
        result = await agent.process({"message": state["user_message"], "context": state.get("context", {}), "intent": state["intent"]})
        state["agent_results"]["product_recommendation"] = result
        state["current_agent"] = "product_recommendation"
        state["response"] = result.get("response", "")
        return state

    async def _order_node(self, state: AgentState) -> AgentState:
        agent = self.agents["order_inquiry"]
        result = await agent.process({"message": state["user_message"], "context": state.get("context", {}), "intent": state["intent"]})
        state["agent_results"]["order_inquiry"] = result
        state["current_agent"] = "order_inquiry"
        state["response"] = result.get("response", "")
        return state

    async def _aftersales_node(self, state: AgentState) -> AgentState:
        agent = self.agents["after_sales"]
        result = await agent.process({"message": state["user_message"], "context": state.get("context", {}), "intent": state["intent"]})
        state["agent_results"]["after_sales"] = result
        state["current_agent"] = "after_sales"
        state["response"] = result.get("response", "")
        return state

    async def _dialogue_node(self, state: AgentState) -> AgentState:
        agent = self.agents["dialogue_management"]
        result = await agent.process({
            "message": state["user_message"],
            "session_id": state.get("session_id", ""),
            "context": state.get("context", {}),
            "intent": state["intent"]
        })
        state["agent_results"]["dialogue_management"] = result
        state["current_agent"] = "dialogue_management"
        state["response"] = result.get("response", "")
        return state

    def _route(self, state: AgentState) -> str:
        if state.get("error"):
            return "general_inquiry"
        intent = state.get("intent", "general_inquiry")
        confidence = state.get("confidence", 0.0)
        if confidence < 0.15:
            return "general_inquiry"
        return intent if intent in [
            "product_inquiry", "product_recommendation",
            "order_query", "order_status",
            "after_sales", "return_request", "complaint",
            "general_inquiry", "greeting", "farewell"
        ] else "general_inquiry"

    async def invoke(self, user_message: str, session_id: str, context: Dict[str, Any] = None) -> Dict[str, Any]:
        if not self.initialized:
            raise RuntimeError("Workflow not initialized.")

        try:
            initial_state: AgentState = {
                "user_message": user_message,
                "session_id": session_id,
                "context": context or {},
                "intent": None,
                "confidence": 0.0,
                "response": None,
                "agent_results": {},
                "current_agent": None,
                "error": None,
            }

            final_state = await self.graph.ainvoke(initial_state)

            return {
                "message": final_state.get("response", ""),
                "agent": final_state.get("current_agent", "unknown"),
                "intent": final_state.get("intent"),
                "confidence": final_state.get("confidence"),
                "data": final_state.get("agent_results", {}).get(final_state.get("current_agent", ""), {})
            }
        except Exception as e:
            logger.error(f"Workflow invocation failed: {e}")
            return {"error": str(e), "agent": "system", "timestamp": datetime.now().isoformat()}

    async def cleanup(self):
        for agent in self.agents.values():
            if hasattr(agent, 'cleanup'):
                await agent.cleanup()
        self.initialized = False
        logger.info("LangGraph workflow cleanup completed.")

    async def get_agent_status(self) -> Dict[str, Any]:
        status = {}
        for name, agent in self.agents.items():
            status[name] = {
                "name": name,
                "description": agent.description,
                "enabled": getattr(agent, 'enabled', True),
                "initialized": getattr(agent, 'initialized', True),
                "request_count": getattr(agent, 'request_count', 0),
                "error_count": getattr(agent, 'error_count', 0),
                "config": getattr(agent, 'config', {}),
            }
        return status
