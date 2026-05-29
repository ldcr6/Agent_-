"""Silk product model."""

from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum


class ProductCategory(str, Enum):
    SCARF = "丝绸围巾"
    SLEEPWEAR = "丝绸睡衣"
    BEDDING = "丝绸床品"
    ACCESSORY = "丝绸配饰"


class SilkProduct(BaseModel):
    product_id: str
    name: str
    category: ProductCategory
    price: float
    material: str = "100%桑蚕丝"
    size: str = ""
    season: str = "四季皆宜"
    features: List[str] = Field(default_factory=list)
    occasion: List[str] = Field(default_factory=list)
    popularity_score: float = 0.5
    stock: int = 100
    description: str = ""
    image_url: Optional[str] = None
