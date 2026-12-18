from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from apps.inventory import (
    check_stock,
    reduce_stock,
    increase_stock,
    set_stock
)
from apps.models import Product

router = APIRouter(prefix="/inventory", tags=["Inventory"])


# ================= GET STOCK =================
@router.get("/{product_id}")
def read_inventory(product_id: int, db: Session = Depends(get_db)):

    product = db.query(Product).filter(Product.id == product_id).first()

    if not product:
        return {"product_id": product_id, "available_stock": 0}

    return {
        "product_id": product_id,
        "available_stock": product.stock_quantity
    }


# ================= SET STOCK =================
@router.post("/set")
def update_stock(product_id: int, stock: int, db: Session = Depends(get_db)):

    try:
        stock_value = int(stock)
    except:
        raise HTTPException(status_code=400, detail="Invalid stock value")

    set_stock(db, product_id, stock_value)

    return {
        "message": "Stock updated successfully",
        "product_id": product_id,
        "stock": stock_value
    }


# ================= REDUCE STOCK =================
@router.post("/reduce")
def reduce(product_id: int, qty: int, db: Session = Depends(get_db)):

    success = reduce_stock(db, product_id, qty)

    if not success:
        raise HTTPException(status_code=400, detail="Insufficient stock")

    return {"message": "Stock reduced"}


# ================= INCREASE STOCK =================
@router.post("/increase")
def increase(product_id: int, qty: int, db: Session = Depends(get_db)):

    success = increase_stock(db, product_id, qty)

    if not success:
        raise HTTPException(status_code=400, detail="Product not found")

    return {"message": "Stock increased"}