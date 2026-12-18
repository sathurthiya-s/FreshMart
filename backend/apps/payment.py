# ==================================
# FILE: apps/routes/payments.py
# CASHFREE SANDBOX INTEGRATION
# ==================================

import os
import uuid
import requests

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from apps.schemas import PaymentRequest
from database import get_db
from apps.models import (
    Payment,
    Order,
    OrderItem,
    Notification
)

from apps.jwt_handler import get_current_user
from apps.inventory import reduce_stock

router = APIRouter(
    prefix="/payments",
    tags=["Payments"]
)

# ================= CASHFREE CONFIG =================
CASHFREE_APP_ID = os.getenv("CASHFREE_APP_ID")
CASHFREE_SECRET_KEY = os.getenv("CASHFREE_SECRET_KEY")
CASHFREE_BASE_URL = os.getenv(
    "CASHFREE_BASE_URL",
    "https://sandbox.cashfree.com/pg"
)

# ================= CREATE CASHFREE PAYMENT =================
@router.post("/pay")
def make_payment(
    data: PaymentRequest,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    order = db.query(Order).filter(
        Order.id == data.order_id
    ).first()

    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    transaction_id = str(uuid.uuid4())

    # ================= CALL CASHFREE CREATE ORDER =================
    url = f"{CASHFREE_BASE_URL}/orders"

    payload = {
        "order_id": str(order.id),
        "order_amount": float(order.total_amount),
        "order_currency": "INR",
        "customer_details": {
            "customer_id": str(user.id),
            "customer_email": getattr(user, "email", "test@gmail.com"),
            "customer_phone": "9999999999"
        },
        "order_meta": {
           "return_url": "http://localhost:5173/payment-success?order_id=5"
        }
    }

    headers = {
        "x-client-id": CASHFREE_APP_ID,
        "x-client-secret": CASHFREE_SECRET_KEY,
        "x-api-version": "2022-09-01",
        "Content-Type": "application/json"
    }

    response = requests.post(url, json=payload, headers=headers)

    cashfree_data = response.json()

    # ================= PAYMENT RECORD =================
    payment = Payment(
        order_id=order.id,
        payment_method=data.payment_method,
        amount=order.total_amount,
        transaction_id=transaction_id,
        payment_status="INITIATED"
    )

    db.add(payment)
    db.commit()

    # ================= RETURN CASHFREE RESPONSE =================
    return {
        "message": "Payment initiated",
        "order_id": order.id,
        "cashfree_response": cashfree_data
    }