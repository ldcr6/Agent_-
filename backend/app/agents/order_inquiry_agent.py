"""Order Inquiry Agent for querying order status and logistics."""

from typing import Dict, Any, Optional
import logging
from datetime import datetime
from .base_agent import BaseAgent

logger = logging.getLogger(__name__)


class OrderInquiryAgent(BaseAgent):
    """Agent responsible for handling order status and logistics inquiries."""

    def __init__(self, config: Dict[str, Any] = None):
        super().__init__(
            agent_id="order_inquiry",
            name="Order Inquiry Agent",
            description="Queries order status, logistics info, and delivery progress",
            config=config or {}
        )
        # Mock order database
        self.orders = {
            "ORD20260501": {
                "order_id": "ORD20260501", "user_id": "U001",
                "products": [{"name": "桑蚕丝印花围巾", "qty": 1, "price": 298.0}],
                "status": "shipped", "total": 298.0,
                "tracking": {"carrier": "顺丰速运", "tracking_no": "SF1234567890", "estimated_delivery": "2026-06-02"},
                "created_at": "2026-05-01T10:00:00"
            },
            "ORD20260515": {
                "order_id": "ORD20260515", "user_id": "U002",
                "products": [{"name": "真丝吊带睡衣套装", "qty": 2, "price": 458.0}],
                "status": "delivered", "total": 916.0,
                "tracking": {"carrier": "中通快递", "tracking_no": "ZT9876543210", "delivered_at": "2026-05-18T14:30:00"},
                "created_at": "2026-05-15T09:00:00"
            },
            "ORD20260520": {
                "order_id": "ORD20260520", "user_id": "U003",
                "products": [{"name": "提花丝绸四件套", "qty": 1, "price": 1280.0}],
                "status": "processing", "total": 1280.0,
                "tracking": None,
                "created_at": "2026-05-20T15:00:00"
            },
        }

    async def process(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        try:
            if not self._validate_input(input_data, ["message"]):
                return self._create_error_response("Invalid input")

            message = input_data["message"]
            context = input_data.get("context", {})

            # Extract order ID from message or context
            order_id = self._extract_order_id(message, context)

            if not order_id:
                return {
                    "success": True,
                    "response": "请提供您的订单号，我可以帮您查询订单状态和物流信息。订单号格式通常为 ORD 开头，例如 ORD20260501。",
                    "data": {"needs_order_id": True},
                    "agent": self.agent_id
                }

            order = self.orders.get(order_id)
            if not order:
                return {
                    "success": True,
                    "response": f"未找到订单 {order_id}，请确认订单号是否正确。",
                    "data": {"order_id": order_id, "found": False},
                    "agent": self.agent_id
                }

            response = self._format_order_response(order)
            self._update_usage_stats(success=True)

            return {
                "success": True,
                "response": response,
                "data": {"order": order, "order_id": order_id},
                "agent": self.agent_id
            }

        except Exception as e:
            logger.error(f"Order inquiry failed: {e}")
            self._update_usage_stats(success=False)
            return self._create_error_response(str(e))

    def _extract_order_id(self, message: str, context: Dict) -> Optional[str]:
        import re
        match = re.search(r'ORD\d{8,}', message.upper())
        if match:
            return match.group()
        return context.get("order_id")

    def _format_order_response(self, order: Dict) -> str:
        status_map = {
            "processing": "处理中",
            "shipped": "已发货",
            "delivered": "已送达",
            "cancelled": "已取消"
        }
        status = status_map.get(order["status"], order["status"])
        products = "、".join([p["name"] for p in order["products"]])

        resp = f"订单 {order['order_id']} 状态：{status}\n商品：{products}\n金额：¥{order['total']:.2f}"

        if order.get("tracking"):
            t = order["tracking"]
            resp += f"\n物流：{t['carrier']}，运单号 {t['tracking_no']}"
            if "estimated_delivery" in t:
                resp += f"\n预计送达：{t['estimated_delivery']}"
            elif "delivered_at" in t:
                resp += f"\n送达时间：{t['delivered_at']}"

        return resp

    def _create_error_response(self, error_message: str) -> Dict[str, Any]:
        return {
            "success": False,
            "response": f"订单查询出现问题：{error_message}",
            "error": error_message,
            "agent": self.agent_id
        }
