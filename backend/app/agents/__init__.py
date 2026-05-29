"""Agent implementations for the intelligent customer service system."""

from .base_agent import BaseAgent
from .intent_recognition_agent import IntentRecognitionAgent
from .product_recommendation_agent import ProductRecommendationAgent
from .order_inquiry_agent import OrderInquiryAgent
from .after_sales_agent import AfterSalesAgent
from .dialogue_management_agent import DialogueManagementAgent

__all__ = [
    "BaseAgent",
    "IntentRecognitionAgent",
    "ProductRecommendationAgent",
    "OrderInquiryAgent",
    "AfterSalesAgent",
    "DialogueManagementAgent"
]