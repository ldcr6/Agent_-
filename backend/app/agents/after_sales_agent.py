"""After-Sales Service Agent for handling returns, exchanges, and complaints."""

from typing import Dict, Any, List
import logging
from .base_agent import BaseAgent

logger = logging.getLogger(__name__)


class AfterSalesAgent(BaseAgent):
    """Agent responsible for handling after-sales service requests."""

    def __init__(self, config: Dict[str, Any] = None):
        super().__init__(
            agent_id="after_sales",
            name="After-Sales Service Agent",
            description="Handles returns, exchanges, quality issues, and complaints",
            config=config or {}
        )
        self.return_policies = {
            "standard": {"days": 7, "condition": "未使用、包装完好", "refund": True},
            "quality_issue": {"days": 30, "condition": "存在质量问题", "refund": True, "compensation": True},
            "wrong_item": {"days": 7, "condition": "收到错误商品", "refund": True, "exchange": True},
        }

    async def process(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        try:
            if not self._validate_input(input_data, ["message"]):
                return self._create_error_response("Invalid input")

            message = input_data["message"].lower()
            context = input_data.get("context", {})

            issue_type = self._classify_issue(message)
            solution = self._generate_solution(issue_type, context)

            self._update_usage_stats(success=True)
            return {
                "success": True,
                "response": solution["response"],
                "data": {"issue_type": issue_type, "solution": solution},
                "agent": self.agent_id
            }
        except Exception as e:
            logger.error(f"After-sales processing failed: {e}")
            self._update_usage_stats(success=False)
            return self._create_error_response(str(e))

    def _classify_issue(self, message: str) -> str:
        import re
        if re.search(r'退货|退款|不想要', message):
            return "return"
        elif re.search(r'换货|换一个|尺码不对', message):
            return "exchange"
        elif re.search(r'质量|破损|瑕疵|脱线|掉色', message):
            return "quality_issue"
        elif re.search(r'投诉|态度|服务差', message):
            return "complaint"
        elif re.search(r'错|发错|不是我订的', message):
            return "wrong_item"
        return "general_inquiry"

    def _generate_solution(self, issue_type: str, context: Dict) -> Dict[str, Any]:
        solutions = {
            "return": {
                "response": "关于退货：\n1. 请在收到商品7天内申请退货\n2. 商品需保持未使用状态，包装完好\n3. 提供订单号和退货原因\n4. 审核通过后，退款将在3-5个工作日内到账\n\n请问您需要现在发起退货申请吗？",
                "policy": self.return_policies["standard"]
            },
            "exchange": {
                "response": "关于换货：\n1. 请在收到商品7天内申请换货\n2. 提供订单号和需要更换的规格\n3. 我们将为您安排换货，运费由我们承担\n\n请提供您的订单号和需要更换的尺码/颜色。",
                "policy": self.return_policies["standard"]
            },
            "quality_issue": {
                "response": "非常抱歉给您带来不好的体验！关于质量问题：\n1. 请拍照记录问题所在\n2. 我们提供30天质量保障\n3. 确认质量问题后，可选择退货退款或换货\n4. 我们将额外提供优惠券作为补偿\n\n请提供订单号和问题照片，我们会尽快处理。",
                "policy": self.return_policies["quality_issue"]
            },
            "complaint": {
                "response": "非常抱歉给您带来不好的体验！我会认真记录您的反馈：\n1. 您的投诉将转交至客服主管\n2. 我们会在24小时内给您回复\n3. 如有需要，可拨打客服热线 400-XXX-XXXX\n\n请问具体是什么问题？我会详细记录。",
                "policy": None
            },
            "wrong_item": {
                "response": "非常抱歉发错了商品！处理方案：\n1. 请保留收到的错误商品\n2. 我们将安排取件并重新发送正确商品\n3. 运费全部由我们承担\n4. 赠送20元优惠券作为补偿\n\n请提供您的订单号，我立即为您处理。",
                "policy": self.return_policies["wrong_item"]
            },
            "general_inquiry": {
                "response": "请问您遇到的是什么问题呢？我可以帮您处理：\n- 退货/退款\n- 换货\n- 质量问题\n- 商品错发\n- 其他问题\n\n请描述您的问题，或提供订单号。",
                "policy": None
            }
        }
        return solutions.get(issue_type, solutions["general_inquiry"])

    def _create_error_response(self, error_message: str) -> Dict[str, Any]:
        return {
            "success": False,
            "response": f"售后处理出现问题：{error_message}",
            "error": error_message,
            "agent": self.agent_id
        }
