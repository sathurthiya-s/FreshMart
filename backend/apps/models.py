from sqlalchemy import (
    Boolean,
    Column,
    Float,
    ForeignKey,
    Integer,
    String,
    DateTime,
    Text,
    func
)

from database import Base

from datetime import datetime
from sqlalchemy.orm import relationship


# ================= USER MODEL =================

class User(Base):

    __tablename__ = "users"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    username = Column(String(100))

    email = Column(
        String(100),
        unique=True
    )

    hashed_password = Column(String(255))

    role = Column(
        String(20),
        default="CUSTOMER"
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )


# ================= CATEGORY MODEL =================

class Category(Base):

    __tablename__ = "categories"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    category_name = Column(
        String(255),
        nullable=False
    )


# ================= PRODUCT MODEL =================

class Product(Base):

    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(255), nullable=False)

    description = Column(Text)

    category_id = Column(
        Integer,
        ForeignKey("categories.id")
    )

    price = Column(Float, nullable=False)

    stock_quantity = Column(Integer, default=0)

    brand = Column(
        String(100),
        nullable=True
    )

    discount_percentage = Column(
        Float,
        default=0
    )

    image = Column(String(500))

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    category = relationship(
        "Category",
        backref="products"
    )

    reviews = relationship(
        "Review",
        backref="product",
        cascade="all, delete"
    )
# ================= CART MODEL =================

class Cart(Base):
    __tablename__ = "cart"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        unique=True   # 🔥 IMPORTANT: one cart per user
    )

    created_at = Column(DateTime, server_default=func.now())

# ================= CART ITEMS MODEL =================

class CartItem(Base):

    __tablename__ = "cart_items"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    cart_id = Column(
        Integer,
        ForeignKey("cart.id")
    )

    product_id = Column(
        Integer,
        ForeignKey("products.id")
    )

    quantity = Column(
        Integer,
        default=1
    )
    
class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    total_amount = Column(Float)
    order_status = Column(String(20), default="PENDING")
    delivery_slot_id = Column(Integer, ForeignKey("delivery_slots.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


# ================= ORDER ITEMS =================
class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    quantity = Column(Integer)
    price = Column(Float)
    
class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"))
    payment_method = Column(String(50))
    payment_status = Column(String(20), default="PENDING")
    amount = Column(Float)
    transaction_id = Column(String(100))
    created_at = Column(DateTime, default=datetime.utcnow)
    
class Inventory(Base):
    __tablename__ = "inventory"

    id = Column(Integer, primary_key=True, index=True)

    product_id = Column(
        Integer,
        ForeignKey("products.id"),
        unique=True
    )

    available_stock = Column(Integer, default=0)

    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )
    
class Delivery(Base):
    __tablename__ = "deliveries"

    id = Column(Integer, primary_key=True, index=True)

    order_id = Column(Integer, ForeignKey("orders.id"))

    delivery_address = Column(String(255))

    delivery_status = Column(
        String(30),
        default="PENDING"
    )

    estimated_time = Column(String(50))

    created_at = Column(DateTime, default=datetime.utcnow)
    
class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"))

    product_id = Column(Integer, ForeignKey("products.id"))

    rating = Column(Integer)

    review_text = Column(String(500))

    created_at = Column(DateTime, default=datetime.utcnow)
    
class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"))

    title = Column(String(255))

    message = Column(String(1000))

    type = Column(String(100))

    is_read = Column(Boolean, default=False)

    created_at = Column(DateTime, default=datetime.utcnow)
    
class Coupon(Base):

    __tablename__ = "coupons"

    id = Column(Integer, primary_key=True, index=True)

    coupon_code = Column(String(100), unique=True, nullable=False)

    discount_type = Column(String(50))  # PERCENTAGE / FIXED

    discount_value = Column(Float)

    minimum_order_amount = Column(Float, default=0)

    expiry_date = Column(DateTime)

    usage_limit = Column(Integer, default=1)

    used_count = Column(Integer, default=0)

    is_active = Column(Boolean, default=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    
# ================= WISHLIST =================
class Wishlist(Base):

    __tablename__ = "wishlist"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id"))

    product_id = Column(Integer, ForeignKey("products.id"))

    created_at = Column(DateTime, default=datetime.utcnow)

    # RELATION
    product = relationship("Product")
class RewardPoints(Base):
    __tablename__ = "reward_points"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))

    points_earned = Column(Integer, default=0)
    points_used = Column(Integer, default=0)

    created_at = Column(DateTime, default=datetime.utcnow)
    
class ReturnRequest(Base):
    __tablename__ = "return_requests"

    id = Column(Integer, primary_key=True, index=True)

    order_id = Column(Integer, ForeignKey("orders.id"))
    user_id = Column(Integer, ForeignKey("users.id"))

    reason = Column(String(500))   # ✅ FIXED
    status = Column(String(50), default="PENDING")  # ✅ FIXED

    created_at = Column(DateTime, default=datetime.utcnow)
    
class DeliverySlot(Base):
    __tablename__ = "delivery_slots"

    id = Column(Integer, primary_key=True, index=True)

    slot_name = Column(String(100))   # ✅ FIXED
    start_time = Column(String(50))   # ✅ FIXED
    end_time = Column(String(50))     # ✅ FIXED

    available_capacity = Column(Integer, default=10)
    
class Campaign(Base):

    __tablename__ = "campaigns"

    id = Column(Integer, primary_key=True, index=True)

    campaign_name = Column(String(255))

    description = Column(String(1000))

    coupon_code = Column(String(100))

    discount_percentage = Column(Float)

    start_date = Column(DateTime)

    end_date = Column(DateTime)

    total_usage = Column(Integer, default=0)

    revenue_generated = Column(Float, default=0)

    is_active = Column(Boolean, default=True)

    created_at = Column(DateTime, default=datetime.utcnow)