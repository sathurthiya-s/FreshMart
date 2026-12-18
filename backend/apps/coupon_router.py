from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from database import get_db
from apps.models import Coupon
from apps.schemas import CouponCreate, ApplyCoupon

router = APIRouter(
    prefix="/coupons",
    tags=["Coupons"]
)

# ================= CREATE COUPON =================
@router.post("/")
def create_coupon(
    data: CouponCreate,
    db: Session = Depends(get_db)
):

    existing = db.query(Coupon).filter(
        Coupon.coupon_code == data.coupon_code
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Coupon already exists"
        )

    coupon = Coupon(
        coupon_code=data.coupon_code,
        discount_type=data.discount_type,
        discount_value=data.discount_value,
        minimum_order_amount=data.minimum_order_amount,
        expiry_date=data.expiry_date,
        usage_limit=data.usage_limit,
        is_active=True
    )

    db.add(coupon)
    db.commit()

    return {
        "message": "Coupon Created Successfully"
    }


# ================= GET COUPONS =================
@router.get("/")
def get_coupons(db: Session = Depends(get_db)):

    coupons = db.query(Coupon).all()

    return coupons


# ================= APPLY COUPON =================
@router.post("/apply")
def apply_coupon(
    data: ApplyCoupon,
    db: Session = Depends(get_db)
):

    coupon = db.query(Coupon).filter(
        Coupon.coupon_code == data.coupon_code,
        Coupon.is_active == True
    ).first()

    if not coupon:
        raise HTTPException(
            status_code=404,
            detail="Invalid coupon"
        )

    # EXPIRED
    if coupon.expiry_date < datetime.utcnow():
        raise HTTPException(
            status_code=400,
            detail="Coupon expired"
        )

    # LIMIT
    if coupon.used_count >= coupon.usage_limit:
        raise HTTPException(
            status_code=400,
            detail="Coupon usage limit exceeded"
        )

    # MINIMUM ORDER
    if data.cart_total < coupon.minimum_order_amount:
        raise HTTPException(
            status_code=400,
            detail=f"Minimum order should be ₹{coupon.minimum_order_amount}"
        )

    # CALCULATE DISCOUNT
    discount = 0

    if coupon.discount_type == "PERCENTAGE":

        discount = (
            data.cart_total *
            coupon.discount_value
        ) / 100

    else:

        discount = coupon.discount_value

    final_total = data.cart_total - discount

    # UPDATE USAGE
    coupon.used_count += 1

    db.commit()

    return {
        "coupon": coupon.coupon_code,
        "discount": discount,
        "final_total": final_total,
        "message": "Coupon Applied Successfully"
    }