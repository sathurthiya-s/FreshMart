from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func

from database import get_db
from apps.models import Review, Product, Notification
from apps.schemas import ReviewCreate

router = APIRouter(
    prefix="/reviews",
    tags=["Reviews"]
)

# ================= CREATE REVIEW =================
@router.post("/")
def create_review(
    data: ReviewCreate,
    db: Session = Depends(get_db)
):

    # CHECK PRODUCT EXISTS
    product = db.query(Product).filter(
        Product.id == data.product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    # CREATE REVIEW
    review = Review(
        product_id=data.product_id,
        rating=data.rating,
        review_text=data.review_text
    )

    db.add(review)
    db.commit()
    db.refresh(review)

    # ================= NOTIFICATION =================
    notification = Notification(
        user_id=1,
        title="Review Submitted",
        message=f"You reviewed {product.name} with {data.rating} stars",
        type="success"
    )

    db.add(notification)
    db.commit()

    return {
        "message": "Review Added Successfully",
        "review": {
            "id": review.id,
            "product_id": review.product_id,
            "rating": review.rating,
            "comment": review.review_text
        }
    }


# ================= GET PRODUCT REVIEWS =================
@router.get("/{product_id}")
def get_product_reviews(
    product_id: int,
    db: Session = Depends(get_db)
):

    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    reviews = db.query(Review).filter(
        Review.product_id == product_id
    ).all()

    avg_rating = db.query(
        func.avg(Review.rating)
    ).filter(
        Review.product_id == product_id
    ).scalar()

    total_reviews = db.query(
        func.count(Review.id)
    ).filter(
        Review.product_id == product_id
    ).scalar()

    review_list = []

    for r in reviews:

        review_list.append({
            "id": r.id,
            "rating": r.rating,
            "comment": r.review_text
        })

    return {
        "average_rating": round(avg_rating or 0, 1),
        "review_count": total_reviews,
        "reviews": review_list
    }