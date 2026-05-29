"""Product Recommendation Agent for silk e-commerce products."""

from typing import Dict, Any, List, Optional
import logging
from .base_agent import BaseAgent
from app.models.product import ProductCategory
from app.utils.llm_client import LLMClient
from app.core.config import settings

logger = logging.getLogger(__name__)


class ProductRecommendationAgent(BaseAgent):
    """Agent responsible for recommending silk products based on user preferences."""
    
    def __init__(self, config: Dict[str, Any] = None):
        """Initialize Product Recommendation Agent."""
        super().__init__(
            agent_id="product_recommendation",
            name="Product Recommendation Agent",
            description="Recommends silk products based on user preferences and needs",
            config=config or {}
        )
        
        # Initialize silk product catalog
        self.product_catalog = self._initialize_product_catalog()
        
        # Recommendation algorithms weights
        self.algorithm_weights = {
            "content_based": 0.6,
            "collaborative": 0.3,
            "popularity": 0.1
        }
        # LLM client
        self.llm = LLMClient(
            base_url=settings.DEFAULT_LLM_URL,
            api_key=settings.DEFAULT_API_KEY,
            model=settings.DEFAULT_MODEL_VERSION
        )
        self.system_prompt = """你是丝绸坊的产品推荐专家。根据客户的需求，从产品目录中推荐最合适的丝绸产品。

产品目录：
- 桑蚕丝印花围巾 ¥298 (100%桑蚕丝, 170cm×53cm, 四季皆宜)
- 真丝吊带睡衣套装 ¥458 (95%桑蚕丝, S/M/L/XL, 春夏秋)
- 提花丝绸四件套 ¥1280 (100%桑蚕丝, 1.5/1.8/2.0米床, 四季皆宜)
- 丝绸家居睡袍 ¥368 (90%桑蚕丝, 均码, 四季皆宜)
- 真丝刺绣手帕礼盒 ¥168 (100%桑蚕丝, 30cm×30cm)
- 丝绸眼罩 ¥128 (100%桑蚕丝, 均码)

回复要求：推荐2-3款产品，说明推荐理由，简洁友好。"""
        
        logger.info("Product Recommendation Agent initialized with silk product catalog.")
    
    def _initialize_product_catalog(self) -> List[Dict[str, Any]]:
        """Initialize silk product catalog with sample products."""
        return [
            {
                "product_id": "SK001",
                "name": "桑蚕丝印花围巾",
                "category": ProductCategory.SCARF,
                "price": 298.00,
                "material": "100%桑蚕丝",
                "size": "170cm × 53cm",
                "season": "四季皆宜",
                "features": ["轻薄透气", "亲肤舒适", "优雅图案"],
                "occasion": ["日常", "送礼", "商务"],
                "popularity_score": 0.85
            },
            {
                "product_id": "SK002",
                "name": "真丝吊带睡衣套装",
                "category": ProductCategory.SLEEPWEAR,
                "price": 458.00,
                "material": "95%桑蚕丝",
                "size": "S/M/L/XL",
                "season": "春夏秋",
                "features": ["丝滑触感", "舒适透气", "优雅设计"],
                "occasion": ["居家", "送礼", "新婚"],
                "popularity_score": 0.92
            },
            {
                "product_id": "SK003",
                "name": "提花丝绸四件套",
                "category": ProductCategory.BEDDING,
                "price": 1280.00,
                "material": "100%桑蚕丝",
                "size": "1.5米/1.8米/2.0米床",
                "season": "四季皆宜",
                "features": ["亲肤养肤", "恒温舒适", "奢华体验"],
                "occasion": ["新婚", "乔迁", "送礼"],
                "popularity_score": 0.88
            },
            {
                "product_id": "SK004",
                "name": "丝绸家居睡袍",
                "category": ProductCategory.SLEEPWEAR,
                "price": 368.00,
                "material": "90%桑蚕丝",
                "size": "均码",
                "season": "四季皆宜",
                "features": ["柔软舒适", "经典款式", "易于打理"],
                "occasion": ["居家", "送礼"],
                "popularity_score": 0.78
            },
            {
                "product_id": "SK005",
                "name": "真丝刺绣手帕礼盒",
                "category": ProductCategory.ACCESSORY,
                "price": 168.00,
                "material": "100%桑蚕丝",
                "size": "30cm × 30cm",
                "season": "四季皆宜",
                "features": ["手工刺绣", "礼盒包装", "精致优雅"],
                "occasion": ["送礼", "商务", "收藏"],
                "popularity_score": 0.75
            }
        ]
    
    async def process(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Process user preferences and recommend products."""
        try:
            # Validate input
            if not self._validate_input(input_data, ["message"]):
                return self._create_error_response("Invalid input data")
            
            message = input_data["message"].lower()
            context = input_data.get("context", {})
            
            # Extract user preferences from message
            preferences = self._extract_preferences(message, context)
            
            # Generate recommendations
            recommendations = await self._generate_recommendations(preferences)
            
            # Try LLM for natural response
            response_message = await self._call_llm(message, context, recommendations)
            if not response_message:
                response_message = self._format_recommendation_response(recommendations, preferences)
            
            # Update usage stats
            self._update_usage_stats(success=True)
            
            return {
                "success": True,
                "response": response_message,
                "recommendations": recommendations,
                "preferences_used": preferences,
                "total_products_considered": len(self.product_catalog),
                "agent": self.agent_id
            }
            
        except Exception as e:
            logger.error(f"Product recommendation failed: {e}")
            self._update_usage_stats(success=False)
            return self._create_error_response(str(e))

    async def _call_llm(self, message: str, context: Dict, recommendations: List[Dict]) -> Optional[str]:
        """Call LLM to generate natural recommendation response."""
        try:
            product_info = ""
            for i, p in enumerate(recommendations[:3], 1):
                product_info += f"\n{i}. {p['name']} - ¥{p['price']:.2f}, {p.get('material', '')}, {p.get('recommendation_reason', '')}"
            
            prompt = f"客户问: {message}\n\n推荐的产品:{product_info}\n\n请用自然友好的语言回复客户，介绍推荐的产品和理由。"
            
            messages = [
                {"role": "system", "content": self.system_prompt},
                {"role": "user", "content": prompt}
            ]
            response = await self.llm.chat_completion(messages=messages, temperature=0.7, max_tokens=300)
            return response.strip() if response else None
        except Exception as e:
            logger.warning(f"LLM call failed: {e}")
            return None

    def _extract_preferences(self, message: str, context: Dict[str, Any]) -> Dict[str, Any]:
        """Extract user preferences from message and context."""
        preferences = {
            "budget": None,
            "category": None,
            "occasion": None,
            "season": None,
            "material": None,
            "keywords": []
        }
        
        # Extract budget information
        budget_patterns = ["预算", "价格", "多少钱", "便宜", "昂贵", "高档"]
        for pattern in budget_patterns:
            if pattern in message:
                if "便宜" in message or "低价" in message:
                    preferences["budget"] = "low"
                elif "昂贵" in message or "高档" in message or "奢华" in message:
                    preferences["budget"] = "high"
                else:
                    preferences["budget"] = "medium"
                break
        
        # Extract category preferences
        category_mapping = {
            "围巾": ProductCategory.SCARF,
            "丝巾": ProductCategory.SCARF,
            "睡衣": ProductCategory.SLEEPWEAR,
            "床品": ProductCategory.BEDDING,
            "床单": ProductCategory.BEDDING,
            "四件套": ProductCategory.BEDDING,
            "手帕": ProductCategory.ACCESSORY,
            "配饰": ProductCategory.ACCESSORY
        }
        
        for keyword, category in category_mapping.items():
            if keyword in message:
                preferences["category"] = category
                break
        
        # Extract occasion preferences
        occasion_mapping = {
            "送礼": "送礼",
            "礼物": "送礼",
            "生日": "生日礼物",
            "结婚": "新婚",
            "新婚": "新婚",
            "商务": "商务",
            "日常": "日常",
            "居家": "居家"
        }
        
        for keyword, occasion in occasion_mapping.items():
            if keyword in message:
                preferences["occasion"] = occasion
                break
        
        # Extract keywords
        silk_keywords = ["丝绸", "真丝", "桑蚕丝", "丝滑", "柔软", "舒适"]
        preferences["keywords"] = [kw for kw in silk_keywords if kw in message]
        
        # Add context preferences
        if context:
            if "budget" in context:
                preferences["budget"] = context["budget"]
            if "category" in context:
                preferences["category"] = context["category"]
        
        return preferences
    
    async def _generate_recommendations(self, preferences: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Generate product recommendations based on preferences."""
        scored_products = []
        
        for product in self.product_catalog:
            score = self._calculate_product_score(product, preferences)
            if score > 0:
                scored_products.append({
                    **product,
                    "relevance_score": score,
                    "recommendation_reason": self._generate_recommendation_reason(product, preferences)
                })
        
        # Sort by relevance score
        scored_products.sort(key=lambda x: x["relevance_score"], reverse=True)
        
        # Return top 5 recommendations
        return scored_products[:5]
    
    def _calculate_product_score(self, product: Dict[str, Any], preferences: Dict[str, Any]) -> float:
        """Calculate product relevance score based on preferences."""
        score = 0.0
        
        # Category match
        if preferences.get("category") and product["category"] == preferences["category"]:
            score += 30.0
        
        # Occasion match
        if preferences.get("occasion") and preferences["occasion"] in product.get("occasion", []):
            score += 25.0
        
        # Budget match
        if preferences.get("budget"):
            budget_score = self._calculate_budget_score(product["price"], preferences["budget"])
            score += budget_score
        
        # Keyword match
        product_text = f"{product['name']} {' '.join(product.get('features', []))}"
        keyword_score = sum(10.0 for kw in preferences.get("keywords", []) if kw in product_text)
        score += min(keyword_score, 30.0)  # Cap keyword score
        
        # Popularity bonus
        score += product.get("popularity_score", 0.5) * 15.0
        
        return score
    
    def _calculate_budget_score(self, price: float, budget_level: str) -> float:
        """Calculate budget match score."""
        if budget_level == "low" and price < 300:
            return 20.0
        elif budget_level == "medium" and 300 <= price < 800:
            return 20.0
        elif budget_level == "high" and price >= 800:
            return 20.0
        else:
            return 5.0  # Small score for any budget
    
    def _generate_recommendation_reason(self, product: Dict[str, Any], preferences: Dict[str, Any]) -> str:
        """Generate recommendation reason for a product."""
        reasons = []
        
        if preferences.get("category") and product["category"] == preferences["category"]:
            reasons.append(f"符合您想要的{product['category'].value}类型")
        
        if preferences.get("occasion") and preferences["occasion"] in product.get("occasion", []):
            reasons.append(f"适合{preferences['occasion']}场合")
        
        if product.get("popularity_score", 0) > 0.8:
            reasons.append("是热销产品")
        
        if not reasons:
            reasons.append("优质丝绸产品")
        
        return "，".join(reasons)
    
    def _format_recommendation_response(self, recommendations: List[Dict[str, Any]], preferences: Dict[str, Any]) -> str:
        """Format recommendation response message."""
        if not recommendations:
            return "抱歉，暂时没有找到完全符合您需求的产品。您可以尝试调整筛选条件，或者告诉我您的具体需求。"
        
        response_parts = ["为您推荐以下丝绸产品："]
        
        for i, product in enumerate(recommendations[:3], 1):
            price_str = f"¥{product['price']:.2f}"
            response_parts.append(
                f"\n{i}. {product['name']}\n"
                f"   价格：{price_str}\n"
                f"   材质：{product['material']}\n"
                f"   推荐理由：{product['recommendation_reason']}"
            )
        
        if len(recommendations) > 3:
            response_parts.append(f"\n还有{len(recommendations)-3}款产品可供选择，您可以告诉我更多需求来获取更精准的推荐。")
        
        return "\n".join(response_parts)
    
    def _create_error_response(self, error_message: str) -> Dict[str, Any]:
        """Create error response."""
        return {
            "success": False,
            "response": f"抱歉，产品推荐出现问题：{error_message}",
            "recommendations": [],
            "error": error_message,
            "agent": self.agent_id
        }
    
    async def search_products(self, criteria: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Search products based on criteria."""
        results = []
        
        for product in self.product_catalog:
            match = True
            
            if "category" in criteria and product["category"] != criteria["category"]:
                match = False
            if "min_price" in criteria and product["price"] < criteria["min_price"]:
                match = False
            if "max_price" in criteria and product["price"] > criteria["max_price"]:
                match = False
            
            if match:
                results.append(product)
        
        return results