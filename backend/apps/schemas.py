from datetime import datetime

from pydantic import BaseModel, EmailStr
from typing import Optional


class UserRegister(BaseModel):
    username: str
    email: EmailStr
    password: str
    role: Optional[str] = "CUSTOMER"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    role: str
    
# ================= PRODUCT SCHEMAS =================

class ProductCreate(BaseModel):
    name: str
    description: str
    category_id: int

    brand: Optional[str] = ""
    discount_percentage: Optional[float] = 0

    price: float
    stock_quantity: int
    image: Optional[str] = None


class ProductResponse(ProductCreate):

    id: int

    class Config:
        from_attributes = True
        
class CartItemCreate(BaseModel):
    product_id: int
    quantity: int


class UpdateQuantity(BaseModel):
    quantity: int
    
class CheckoutRequest(BaseModel):
    pass
class PaymentRequest(BaseModel):
    order_id: int
    payment_method: str
    
class InventoryBase(BaseModel):
    product_id: int
    available_stock: int


class InventoryCreate(InventoryBase):
    pass


class InventoryUpdate(BaseModel):
    available_stock: int


class InventoryOut(InventoryBase):
    id: int
    updated_at: datetime

    class Config:
        orm_mode = True
        
class DeliveryCreate(BaseModel):
    order_id: int
    address: str
    estimated_time: str
    
class ReviewCreate(BaseModel):

    product_id: int
    rating: int
    review_text: str
    
class NotificationCreate(BaseModel):

    user_id: int

    title: str

    message: str

    type: str


class NotificationResponse(BaseModel):

    id: int

    user_id: int

    title: str

    message: str

    type: str

    is_read: bool

    created_at: datetime

    class Config:
        orm_mode = True
        
class CouponCreate(BaseModel):

    coupon_code: str

    discount_type: str

    discount_value: float

    minimum_order_amount: float

    expiry_date: datetime

    usage_limit: int


class ApplyCoupon(BaseModel):

    coupon_code: str

    cart_total: float
    
class RewardResponse(BaseModel):
    points_earned: int
    points_used: int
    
class CampaignCreate(BaseModel):

    campaign_name: str

    description: str

    coupon_code: str

    discount_percentage: float

    start_date: datetime

    end_date: datetime