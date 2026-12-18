from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import datetime

from database import get_db
from apps.models import Order, ReturnRequest
from apps.jwt_handler import get_current_user

router = APIRouter(
    prefix="/returns",
    tags=["Returns"]
)


# ================= SCHEMA =================

class ReturnRequestSchema(BaseModel):
    order_id: int
    reason: str


# ================= CREATE RETURN REQUEST =================

@router.post("/request")
def request_return(
    data: ReturnRequestSchema,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    order = db.query(Order).filter(
        Order.id == data.order_id,
        Order.user_id == user.id
    ).first()

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    if order.order_status != "DELIVERED":
        raise HTTPException(
            status_code=400,
            detail="Return allowed only for delivered orders"
        )

    existing = db.query(ReturnRequest).filter(
        ReturnRequest.order_id == data.order_id,
        ReturnRequest.user_id == user.id
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Return request already submitted"
        )

    new_return = ReturnRequest(
        order_id=data.order_id,
        user_id=user.id,
        reason=data.reason,
        status="PENDING",
        created_at=datetime.utcnow()
    )

    db.add(new_return)
    db.commit()
    db.refresh(new_return)

    return {
        "message": "Return request submitted successfully"
    }


# ================= GET MY RETURNS =================

@router.get("/my")
def get_my_returns(
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    returns = db.query(ReturnRequest).filter(
        ReturnRequest.user_id == user.id
    ).all()

    return [
        {
            "id": r.id,
            "order_id": r.order_id,
            "reason": r.reason,
            "status": r.status,
            "created_at": r.created_at
        }
        for r in returns
    ]


# ================= GET ALL RETURNS (ADMIN) =================

@router.get("/")
def get_all_returns(
    db: Session = Depends(get_db)
):

    returns = db.query(ReturnRequest).all()

    return [
        {
            "id": r.id,
            "user_id": r.user_id,
            "order_id": r.order_id,
            "reason": r.reason,
            "status": r.status,
            "created_at": r.created_at
        }
        for r in returns
    ]