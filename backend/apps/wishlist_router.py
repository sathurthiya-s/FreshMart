from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from apps.models import Wishlist, Product
from apps.jwt_handler import get_current_user

router = APIRouter(
    prefix="/wishlist",
    tags=["Wishlist"]
)

# ================= ADD TO WISHLIST =================
@router.post("/add/{product_id}")
def add_to_wishlist(
    product_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    existing = db.query(Wishlist).filter(
        Wishlist.user_id == user.id,
        Wishlist.product_id == product_id
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Already in wishlist"
        )

    item = Wishlist(
        user_id=user.id,
        product_id=product_id
    )

    db.add(item)
    db.commit()

    return {
        "message": "Added to wishlist"
    }


# ================= GET WISHLIST =================
@router.get("/")
def get_wishlist(
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    items = db.query(Wishlist).filter(
        Wishlist.user_id == user.id
    ).all()

    return [
        {
            "id": item.id,
            "product_id": item.product.id,
            "name": item.product.name,
            "price": item.product.price,
            "image": item.product.image,
            "description": item.product.description
        }
        for item in items
    ]


# ================= REMOVE =================
@router.delete("/{wishlist_id}")
def remove_wishlist(
    wishlist_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    item = db.query(Wishlist).filter(
        Wishlist.id == wishlist_id,
        Wishlist.user_id == user.id
    ).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Wishlist item not found"
        )

    db.delete(item)
    db.commit()

    return {
        "message": "Removed from wishlist"
    }