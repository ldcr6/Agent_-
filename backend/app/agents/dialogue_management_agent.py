"""Dialogue Management Agent for managing conversation flow and context."""

from typing import Dict, Any, Optional, List
import logging
from datetime import datetime
from .base_agent import BaseAgent
from app.utils.llm_client import LLMClient
from app.core.config import settings

logger = logging.getLogger(__name__)


class DialogueManagementAgent(BaseAgent):
    """Agent responsible for managing dialogue flow, context, and routing."""

    def __init__(self, config: Dict[str, Any] = None):
        super().__init__(
            agent_id="dialogue_management",
            name="Dialogue Management Agent",
            description="Manages conversation flow, context, and routes requests",
            config=config or {}
        )
        self.sessions: Dict[str, List[Dict]] = {}
        self.llm = LLMClient(
            base_url=settings.DEFAULT_LLM_URL,
            api_key=settings.DEFAULT_API_KEY,
            model=settings.DEFAULT_MODEL_VERSION
        )
        self.system_prompt = """你是丝绸坊的智能客服小丝，专门销售高品质丝绸产品（丝绸围巾、丝绸睡衣、丝绸床品）。

你的职责：
1. 回答关于丝绸产品的问题（材质、价格、尺寸、保养等）
2. 根据客户需求推荐合适的丝绸产品
3. 处理订单查询和物流问题
4. 处理售后问题（退换货、质量投诉等）
5. 提供丝绸保养知识

回复要求：
- 简洁友好，像真人客服一样自然
- 如果不确定或超出范围，引导客户联系人工客服
- 回复控制在200字以内"""

    async def process(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        try:
            if not self._validate_input(input_data, ["message"]):
                return self._create_error_response("Invalid input")

            message = input_data["message"]
            session_id = input_data.get("session_id", "default")
            context = input_data.get("context", {})
            intent = input_data.get("intent", "general_inquiry")

            # Update session history
            if session_id not in self.sessions:
                self.sessions[session_id] = []
            self.sessions[session_id].append({
                "role": "user", "content": message,
                "timestamp": datetime.now().isoformat()
            })

            # Try LLM first for intelligent response
            response = await self._call_llm(message, session_id, intent)

            # Fallback to pattern matching if LLM fails
            if not response:
                response = self._generate_response(message, intent, context)

            self.sessions[session_id].append({
                "role": "assistant", "content": response,
                "timestamp": datetime.now().isoformat()
            })

            self._update_usage_stats(success=True)
            return {
                "success": True,
                "response": response,
                "data": {
                    "session_id": session_id,
                    "turn_count": len(self.sessions[session_id]),
                    "intent": intent
                },
                "agent": self.agent_id
            }
        except Exception as e:
            logger.error(f"Dialogue management failed: {e}")
            self._update_usage_stats(success=False)
            return self._create_error_response(str(e))

    async def _call_llm(self, message: str, session_id: str, intent: str) -> Optional[str]:
        """Call LLM for intelligent response."""
        try:
            # Build conversation history for context
            history = self.sessions.get(session_id, [])[-8:]  # Last 8 messages
            messages = [{"role": "system", "content": self.system_prompt}]
            for msg in history:
                role = "user" if msg["role"] == "user" else "assistant"
                messages.append({"role": role, "content": msg["content"]})
            messages.append({"role": "user", "content": message})

            response = await self.llm.chat_completion(
                messages=messages,
                temperature=0.7,
                max_tokens=512
            )
            return response.strip() if response else None
        except Exception as e:
            logger.warning(f"LLM call failed, falling back to pattern matching: {e}")
            return None

    def _generate_response(self, message: str, intent: str, context: Dict) -> str:
        """Fallback pattern-matching response generation."""
        import re

        if re.search(r'你好|您好|hi|hello|嗨', message, re.IGNORECASE):
            return "您好！欢迎光临丝绸坊！我是您的智能客服小丝，很高兴为您服务。请问有什么可以帮您的？\n\n我可以帮您：\n- 了解丝绸产品信息\n- 推荐合适的丝绸商品\n- 查询订单和物流\n- 处理售后问题"

        if re.search(r'谢谢|感谢|多谢|辛苦', message, re.IGNORECASE):
            return "不客气！很高兴能帮到您。如果还有其他问题，随时找我哦~ 祝您生活愉快！🌸"

        if re.search(r'再见|拜拜|bye', message, re.IGNORECASE):
            return "感谢您的咨询，再见！期待下次为您服务~ 🌸"

        if re.search(r'材质|面料|桑蚕丝|真丝|区别', message, re.IGNORECASE):
            return "关于丝绸材质的小知识：\n\n🧵 桑蚕丝：最优质的丝绸原料，光泽柔和，手感细腻\n🧶 柞蚕丝：质地较粗，颜色偏黄，耐用性好\n🎀 混纺丝绸：与其他纤维混纺，更易打理\n\n我们产品主要使用100%桑蚕丝，品质有保障！"

        if re.search(r'保养|洗涤|护理|怎么洗', message, re.IGNORECASE):
            return "丝绸保养小贴士：\n\n🧺 洗涤：建议手洗，水温30°C以下，中性洗涤液\n☀️ 晾晒：阴凉处晾干，避免阳光直射\n👔 熨烫：低温熨烫，微湿状态下进行\n📦 存放：避免樟脑丸，用透气布袋存放"

        return "您好！我是丝绸坊智能客服，请问有什么可以帮您的？\n\n您可以问我：\n- 丝绸产品推荐\n- 订单物流查询\n- 售后退换货\n- 丝绸保养知识"

    def _create_error_response(self, error_message: str) -> Dict[str, Any]:
        return {
            "success": False,
            "response": f"对话管理出现问题：{error_message}",
            "error": error_message,
            "agent": self.agent_id
        }
