from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from collections import Counter

from database import get_db
from apps.jwt_handler import get_current_user
from apps.models import Order, OrderItem, Product

router = APIRouter(
    prefix="/recommendations",
    tags=["Recommendations"]
)


@router.get("/")
def get_recommendations(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):

    # =========================
    # STEP 1: USER ORDERS
    # =========================
    user_orders = db.query(Order).filter(
        Order.user_id == current_user.id
    ).all()

    order_ids = [o.id for o in user_orders]

    # =========================
    # STEP 2: ORDER ITEMS
    # =========================
    order_items = db.query(OrderItem).filter(
        OrderItem.order_id.in_(order_ids)
    ).all()

    product_ids = [item.product_id for item in order_items]

    product_counter = Counter(product_ids)

    favorite_products = [
        pid for pid, _ in product_counter.most_common(5)
    ]

    # =========================
    # STEP 3: RECOMMENDED PRODUCTS
    # =========================
    recommended_products = db.query(Product).filter(
        ~Product.id.in_(favorite_products)
    ).limit(8).all()

    # =========================
    # STEP 4: FREQUENTLY BOUGHT TOGETHER (REAL LOGIC)
    # =========================
    pair_counter = Counter()

    for order in user_orders:

        items = db.query(OrderItem).filter(
            OrderItem.order_id == order.id
        ).all()

        ids = [i.product_id for i in items]

        for i in range(len(ids)):
            for j in range(i + 1, len(ids)):
                pair_counter[(ids[i], ids[j])] += 1

    related_ids = set()

    for (p1, p2), _ in pair_counter.most_common(5):
        related_ids.add(p1)
        related_ids.add(p2)

    frequently_bought = db.query(Product).filter(
        Product.id.in_(list(related_ids))
    ).limit(6).all()

    # =========================
    # STEP 5: TRENDING PRODUCTS (REAL)
    # =========================
    popular_products = (
        db.query(Product)
        .join(OrderItem, Product.id == OrderItem.product_id)
        .group_by(Product.id)
        .order_by(func.count(OrderItem.product_id).desc())
        .limit(8)
        .all()
    )

    # =========================
    # FINAL RESPONSE
    # =========================
    return {
        "recommended_products": recommended_products,
        "frequently_bought": frequently_bought,
        "popular_products": popular_products
    }