from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime

from database import get_db
from apps.models import (
    Order,
    OrderItem,
    Product,
    User
)

router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"]
)


# ================= DASHBOARD =================

@router.get("/dashboard")
def dashboard(db: Session = Depends(get_db)):

    today = datetime.utcnow().date()

    today_sales = (
        db.query(func.sum(Order.total_amount))
        .filter(func.date(Order.created_at) == today)
        .scalar()
    ) or 0

    monthly_revenue = (
        db.query(func.sum(Order.total_amount))
        .scalar()
    ) or 0

    total_orders = db.query(Order).count()

    total_customers = db.query(User).count()

    return {
        "today_sales": today_sales,
        "monthly_revenue": monthly_revenue,
        "total_orders": total_orders,
        "total_customers": total_customers
    }


# ================= TOP PRODUCTS =================

@router.get("/top-products")
def top_products(db: Session = Depends(get_db)):

    data = (
        db.query(
            Product.name,
            func.sum(OrderItem.quantity).label("sold")
        )
        .join(OrderItem, Product.id == OrderItem.product_id)
        .group_by(Product.id)
        .order_by(func.sum(OrderItem.quantity).desc())
        .limit(10)
        .all()
    )

    return [
        {
            "product_name": x.name,
            "sold_quantity": x.sold
        }
        for x in data
    ]


# ================= CUSTOMER TRENDS =================

@router.get("/customer-trends")
def customer_trends(db: Session = Depends(get_db)):

    data = (
        db.query(
            User.username,
            func.count(Order.id).label("orders"),
            func.sum(Order.total_amount).label("amount")
        )
        .join(Order, User.id == Order.user_id)
        .group_by(User.id)
        .all()
    )

    return [
        {
            "customer": x.username,
            "orders": x.orders,
            "amount": x.amount or 0
        }
        for x in data
    ]


# ================= INVENTORY REPORT =================

@router.get("/inventory-report")
def inventory_report(db: Session = Depends(get_db)):

    products = db.query(Product).all()

    return [
        {
            "product": p.name,
            "stock": p.stock_quantity
        }
        for p in products
    ]


# ================= MONTHLY REVENUE =================

@router.get("/monthly-revenue")
def monthly_revenue(db: Session = Depends(get_db)):

    data = (
        db.query(
            func.month(Order.created_at).label("month"),
            func.sum(Order.total_amount).label("revenue")
        )
        .group_by(func.month(Order.created_at))
        .all()
    )

    months = [
        "Jan","Feb","Mar","Apr","May","Jun",
        "Jul","Aug","Sep","Oct","Nov","Dec"
    ]

    return [
        {
            "month": months[x.month - 1],
            "revenue": float(x.revenue)
        }
        for x in data
    ]