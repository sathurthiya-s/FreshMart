from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from apps.schemas import DeliveryCreate
from apps.auth_dependency import get_current_user
from database import get_db
from apps.models import Delivery, Notification, Order

router = APIRouter(
    prefix="/delivery",
    tags=["Delivery"]
)

# ================= STATUS SCHEMA =================
class DeliveryStatusUpdate(BaseModel):
    status: str


# ================= GET ALL DELIVERY =================
@router.get("/all")
def get_all_deliveries(db: Session = Depends(get_db)):

    deliveries = db.query(Delivery).all()

    return [
        {
            "id": d.id,
            "order_id": d.order_id,
            "delivery_address": d.delivery_address,
            "estimated_time": d.estimated_time,
            "delivery_status": d.delivery_status
        }
        for d in deliveries
    ]


# ================= CREATE DELIVERY =================
@router.post("/create")
def create_delivery(
    data: DeliveryCreate,
    db: Session = Depends(get_db)
):

    delivery = Delivery(
        order_id=data.order_id,
        delivery_address=data.address,
        estimated_time=data.estimated_time,
        delivery_status="PENDING"
    )

    db.add(delivery)
    db.commit()
    db.refresh(delivery)

    # NOTIFICATION
    order = db.query(Order).filter(
        Order.id == data.order_id
    ).first()

    if order:
        db.add(
            Notification(
                user_id=order.user_id,
                title="Order Confirmed",
                message=f"Delivery created for Order #{data.order_id}",
                type="success"
            )
        )

    db.commit()

    return {
        "message": "Delivery created"
    }


# ================= GET DELIVERY BY ORDER ID (FIXED ROUTE) =================
@router.get("/{order_id}")
def get_delivery(order_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    
    print("CURRENT USER ID:", user["id"])
    print("ORDER ID:", order_id)

    order = db.query(Order).filter(
        Order.id == order_id,
        Order.user_id == user["id"]   # ✅ FIX HERE
    ).first()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    

    delivery = db.query(Delivery).filter(
        Delivery.order_id == order_id
    ).first()

    steps = {
        "PENDING": 0,
        "CONFIRMED": 1,
        "PACKED": 2,
        "SHIPPED": 3,
        "OUT_FOR_DELIVERY": 4,
        "DELIVERED": 5
    }

    return {
        "order_id": order.id,
        "delivery_status": delivery.delivery_status if delivery else order.order_status,
        "step_index": steps.get(order.order_status, 0),
        "tracking_message": "Your order is being processed",
        "delivery_address": delivery.delivery_address if delivery else "Not available",
        "estimated_time": delivery.estimated_time if delivery else "Updating..."
    }
# ================= UPDATE STATUS =================
@router.put("/status/{order_id}")
def update_status(
    order_id: int,
    data: DeliveryStatusUpdate,
    db: Session = Depends(get_db)
):

    delivery = db.query(Delivery).filter(
        Delivery.order_id == order_id
    ).first()

    if not delivery:
        raise HTTPException(
            status_code=404,
            detail="Delivery not found"
        )

    order = db.query(Order).filter(
        Order.id == order_id
    ).first()

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    status = data.status.upper()

    # UPDATE DELIVERY STATUS
    delivery.delivery_status = status

    # UPDATE ORDER STATUS
    order.order_status = status

    # NOTIFICATION TITLE & MESSAGE
    title = "Order Update"
    message = f"Order #{order_id} status updated"

    if status == "CONFIRMED":
        title = "Order Confirmed"
        message = f"Your Order #{order_id} has been confirmed."

    elif status == "PACKED":
        title = "Order Packed"
        message = f"Your Order #{order_id} has been packed."

    elif status == "OUT_FOR_DELIVERY":
        title = "Out For Delivery"
        message = f"Your Order #{order_id} is out for delivery."

    elif status == "DELIVERED":
        title = "Delivered"
        message = f"Your Order #{order_id} has been delivered successfully."

    elif status == "CANCELLED":
        title = "Order Cancelled"
        message = f"Your Order #{order_id} has been cancelled."

    # CREATE NOTIFICATION
    db.add(
        Notification(
            user_id=order.user_id,
            title=title,
            message=message,
            type="delivery"
        )
    )

    db.commit()

    db.refresh(delivery)

    return {
        "message": "Delivery status updated successfully",
        "updated_status": delivery.delivery_status
    }