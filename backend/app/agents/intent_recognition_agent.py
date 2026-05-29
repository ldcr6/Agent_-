"""Intent Recognition Agent for classifying user intents."""

from typing import Dict, Any, List
import logging
import re
from .base_agent import BaseAgent

logger = logging.getLogger(__name__)


class IntentRecognitionAgent(BaseAgent):
    """Agent responsible for recognizing user intents from messages."""
    
    def __init__(self, config: Dict[str, Any] = None):
        """Initialize Intent Recognition Agent."""
        super().__init__(
            agent_id="intent_recognition",
            name="Intent Recognition Agent",
            description="Analyzes user messages to identify intent categories",
            config=config or {}
        )
        
        # Intent patterns for silk e-commerce domain
        self.intent_patterns = {
            "product_inquiry": [
                r"丝绸", r"围巾", r"睡衣", r"床品", r"材质", r"保养", r"护理",
                r"价格", r"多少钱", r"规格", r"尺寸", r"颜色", r"款式"
            ],
            "product_recommendation": [
                r"推荐", r"建议", r"适合", r"选择", r"买什么", r"送礼",
                r"礼物", r"生日", r"结婚", r"节日"
            ],
            "order_query": [
                r"订单", r"物流", r"发货", r"配送", r"快递", r"到货",
                r"运单号", r"查单", r"订单状态", r"什么时候到"
            ],
            "after_sales": [
                r"退货", r"换货", r"退款", r"质量问题", r"破损", r"投诉",
                r"售后", r"维修", r"补偿", r"赔偿", r"不满意"
            ],
            "greeting": [
                r"你好", r"您好", r"hi", r"hello", r"嗨", r"早上好",
                r"下午好", r"晚上好", r"在吗", r"在不在"
            ],
            "farewell": [
                r"再见", r"拜拜", r"bye", r"byebye", r"下次见",
                r"谢谢", r"感谢", r"多谢", r"辛苦了"
            ]
        }
        
        # Confidence thresholds
        self.high_confidence_threshold = 0.6
        self.medium_confidence_threshold = 0.3
        
        logger.info("Intent Recognition Agent initialized with silk e-commerce patterns.")
    
    async def process(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Process user message and identify intent."""
        try:
            # Validate input
            if not self._validate_input(input_data, ["message"]):
                return self._create_error_response("Invalid input data")
            
            message = input_data["message"].lower().strip()
            context = input_data.get("context", {})
            
            # Analyze message for intents
            intents = self._analyze_intents(message)
            
            # Get primary intent
            primary_intent, confidence = self._get_primary_intent(intents)
            
            # Update usage stats
            self._update_usage_stats(success=True)
            
            return {
                "success": True,
                "intent": primary_intent,
                "confidence": confidence,
                "all_intents": intents,
                "message_length": len(message),
                "context_used": bool(context),
                "agent": self.agent_id
            }
            
        except Exception as e:
            logger.error(f"Intent recognition failed: {e}")
            self._update_usage_stats(success=False)
            return self._create_error_response(str(e))
    
    def _analyze_intents(self, message: str) -> Dict[str, float]:
        """Analyze message and return intent scores."""
        intents = {}
        
        for intent, patterns in self.intent_patterns.items():
            score = 0.0
            matched_patterns = []
            
            for pattern in patterns:
                if re.search(pattern, message, re.IGNORECASE):
                    score += 1.0
                    matched_patterns.append(pattern)
            
            # Normalize score - use matched count ratio with minimum threshold
            if patterns:
                # At least one match is enough for medium confidence
                score = min(score / max(len(patterns) * 0.3, 1), 1.0)
            
            if score > 0:
                intents[intent] = {
                    "score": score,
                    "matched_patterns": matched_patterns
                }
        
        return intents
    
    def _get_primary_intent(self, intents: Dict[str, Any]) -> tuple:
        """Get the primary intent from analyzed intents."""
        if not intents:
            return "general_inquiry", 0.0
        
        # Sort intents by score
        sorted_intents = sorted(
            intents.items(),
            key=lambda x: x[1]["score"] if isinstance(x[1], dict) else x[1],
            reverse=True
        )
        
        primary_intent, intent_data = sorted_intents[0]
        confidence = intent_data["score"] if isinstance(intent_data, dict) else intent_data
        
        # Apply confidence thresholds
        if confidence >= self.high_confidence_threshold:
            return primary_intent, confidence
        elif confidence >= self.medium_confidence_threshold:
            return primary_intent, confidence * 0.8  # Reduce confidence
        else:
            return "general_inquiry", confidence
    
    def _create_error_response(self, error_message: str) -> Dict[str, Any]:
        """Create error response."""
        return {
            "success": False,
            "intent": "error",
            "confidence": 0.0,
            "error": error_message,
            "agent": self.agent_id
        }
    
    async def get_confidence_level(self, confidence: float) -> str:
        """Get confidence level description."""
        if confidence >= self.high_confidence_threshold:
            return "high"
        elif confidence >= self.medium_confidence_threshold:
            return "medium"
        else:
            return "low"
    
    async def update_patterns(self, intent: str, patterns: List[str]):
        """Update intent patterns for a specific intent."""
        if intent in self.intent_patterns:
            self.intent_patterns[intent].extend(patterns)
            logger.info(f"Updated patterns for intent '{intent}'.")
        else:
            self.intent_patterns[intent] = patterns
            logger.info(f"Added new intent '{intent}' with patterns.")