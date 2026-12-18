# Backend (`products_router.py`)


from fastapi import APIRouter, Depends, Form, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from sqlalchemy import func

from database import get_db
from apps.models import Product, Review

import shutil
import os
import time

router = APIRouter(
    prefix="/products",
    tags=["Products"]
)

UPLOAD_DIR = "static/images"

os.makedirs(UPLOAD_DIR, exist_ok=True)


# ================= CREATE PRODUCT =================
@router.post("/")
def create_product(
    name: str = Form(...),
    description: str = Form(...),
    category_id: int = Form(...),

    brand: str = Form(""),
    discount_percentage: float = Form(0),

    price: float = Form(...),
    stock_quantity: int = Form(...),

    image: UploadFile = File(...),

    db: Session = Depends(get_db)
):

    file_name = f"{int(time.time())}_{image.filename}"

    file_path = f"{UPLOAD_DIR}/{file_name}"

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(image.file, buffer)

    new_product = Product(
        name=name,
        description=description,
        category_id=category_id,

        brand=brand,
        discount_percentage=discount_percentage,

        price=price,
        stock_quantity=stock_quantity,

        image=file_path
    )

    db.add(new_product)

    db.commit()

    db.refresh(new_product)

    return {
        "message": "Product Added Successfully",
        "product": {
            "id": new_product.id,
            "name": new_product.name,
            "brand": new_product.brand,
            "discount_percentage": new_product.discount_percentage
        }
    }


# ================= GET PRODUCTS =================
@router.get("/")
def get_products(
    db: Session = Depends(get_db)
):

    products = db.query(Product).all()

    final_products = []

    for product in products:

        avg_rating = db.query(
            func.avg(Review.rating)
        ).filter(
            Review.product_id == product.id
        ).scalar()

        review_count = db.query(
            func.count(Review.id)
        ).filter(
            Review.product_id == product.id
        ).scalar()

        reviews = db.query(Review).filter(
            Review.product_id == product.id
        ).all()

        review_list = []

        for r in reviews:

            review_list.append({
                "id": r.id,
                "rating": r.rating,
                "review_text": r.review_text
            })

        final_products.append({
            "id": product.id,
            "name": product.name,
            "description": product.description,
            "category_id": product.category_id,
            "price": product.price,
            "stock_quantity": product.stock_quantity,
            "image": product.image,
            "average_rating": round(avg_rating or 0, 1),
            "review_count": review_count,
            "reviews": review_list
        })

    return final_products


# ================= UPDATE PRODUCT =================
@router.put("/{id}")
def update_product(
    id: int,
    name: str = Form(...),
    description: str = Form(...),
    category_id: int = Form(...),

    # MODULE 18
    brand: str = Form(""),
    discount_percentage: float = Form(0),

    price: float = Form(...),
    stock_quantity: int = Form(...),

    image: UploadFile = File(None),
    db: Session = Depends(get_db)
):

    product = db.query(Product).filter(
        Product.id == id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product Not Found"
        )

    product.name = name
    product.description = description
    product.category_id = category_id

    # MODULE 18
    product.brand = brand
    product.discount_percentage = discount_percentage

    product.price = price
    product.stock_quantity = stock_quantity

    # UPDATE IMAGE
    if image:

        file_name = f"{int(time.time())}_{image.filename}"

        file_path = f"{UPLOAD_DIR}/{file_name}"

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)

        product.image = file_path

    db.commit()
    db.refresh(product)

    return {
        "message": "Product Updated Successfully"
    }


# ================= DELETE PRODUCT =================
@router.delete("/{id}")
def delete_product(
    id: int,
    db: Session = Depends(get_db)
):

    product = db.query(Product).filter(
        Product.id == id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product Not Found"
        )

    db.delete(product)

    db.commit()

    return {
        "message": "Product Deleted Successfully"
    }

