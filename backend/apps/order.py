from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import datetime

from database import get_db
from apps.models import (
    Order,
    OrderItem,
    CartItem,
    Product,
    DeliverySlot,
    Delivery,
    RewardPoints
)

from apps.jwt_handler import get_current_user
from apps.cart import get_or_create_cart

router = APIRouter(
    prefix="/orders",
    tags=["Orders"]
)


# ================= SCHEMA =================

class PlaceOrderRequest(BaseModel):
    delivery_slot_id: int | None = None
    payment_method: str = "COD"
    redeem_points: int = 0


# ================= PLACE ORDER =================

@router.post("/place")
def place_order(
    data: PlaceOrderRequest,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    print("=== ORDER DEBUG START ===")
    print("USER:", user.id)

    cart = get_or_create_cart(db, user.id)

    cart_items = db.query(CartItem).filter(
        CartItem.cart_id == cart.id
    ).all()

    if len(cart_items) == 0:
        raise HTTPException(
            status_code=400,
            detail="No items in cart"
        )

    total_amount = 0

    for item in cart_items:

        product = db.query(Product).filter(
            Product.id == item.product_id
        ).first()

        if product:
            total_amount += (
                product.price * item.quantity
            )

    # ================= CREATE ORDER =================

    order = Order(
        user_id=user.id,
        total_amount=total_amount,
        order_status="PENDING",
        created_at=datetime.utcnow(),
        delivery_slot_id=data.delivery_slot_id
    )

    db.add(order)
    db.flush()

    # ================= CREATE DELIVERY =================

    delivery = Delivery(
        order_id=order.id,
        delivery_address="Chennai, Tamil Nadu",
        estimated_time="2-3 days",
        delivery_status="PENDING"
    )

    db.add(delivery)

    # ================= ORDER ITEMS =================

    for item in cart_items:

        product = db.query(Product).filter(
            Product.id == item.product_id
        ).first()

        if product:

            db.add(
                OrderItem(
                    order_id=order.id,
                    product_id=product.id,
                    quantity=item.quantity,
                    price=product.price
                )
            )

    # ================= REWARD POINTS =================

    earned_points = int(total_amount / 100)

    reward = RewardPoints(
        user_id=user.id,
        points_earned=earned_points,
        points_used=0
    )

    db.add(reward)

    # ================= CLEAR CART =================

    db.query(CartItem).filter(
        CartItem.cart_id == cart.id
    ).delete()

    db.commit()

    return {
        "message": "Order placed successfully",
        "order_id": order.id,
        "total_amount": total_amount,
        "reward_points_earned": earned_points
    }

# ================= MY ORDERS =================

@router.get("/my")
def my_orders(
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    print("USER:", user)
    print("USER ID:", user.id)

    orders = db.query(Order).filter(
        Order.user_id == user.id
    ).all()

    print("ORDERS FOUND:", len(orders))

    return [
        {
            "id": o.id,
            "total_amount": o.total_amount,
            "status": o.order_status,
            "created_at": o.created_at
        }
        for o in orders
    ]

# ================= ADMIN - ALL ORDERS =================

@router.get("/admin/all")
def get_all_orders(
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    if user.role.upper() != "ADMIN":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    orders = db.query(Order).all()

    return [
        {
            "id": o.id,
            "user_id": o.user_id,
            "total_amount": o.total_amount,
            "status": o.order_status,
            "created_at": o.created_at
        }
        for o in orders
    ]
    
# ================= ADMIN - UPDATE ORDER STATUS =================

@router.put("/admin/status/{order_id}")
def update_order_status(
    order_id: int,
    status: str,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    if user.role.upper() != "ADMIN":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    order = db.query(Order).filter(
        Order.id == order_id
    ).first()

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    order.order_status = status

    db.commit()
    db.refresh(order)

    return {
        "message": "Order status updated successfully",
        "order_id": order.id,
        "status": order.order_status
    }
    
