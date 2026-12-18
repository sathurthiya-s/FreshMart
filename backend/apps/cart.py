from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from apps.models import Cart, CartItem, Product
from apps.jwt_handler import get_current_user
from apps.schemas import CartItemCreate, UpdateQuantity

router = APIRouter(prefix="/cart", tags=["Cart"])


# ================= HELPER =================
def get_or_create_cart(db: Session, user_id: int):
    cart = db.query(Cart).filter(Cart.user_id == user_id).first()

    if not cart:
        cart = Cart(user_id=user_id)
        db.add(cart)
        db.commit()
        db.refresh(cart)

    return cart


# ================= GET CART =================
# ================= GET CART =================
@router.get("/")
def get_cart(
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    print("\n=== GET CART DEBUG ===")
    print("USER ID:", user.id)

    cart = get_or_create_cart(db, user.id)

    print("CART ID:", cart.id)

    items = db.query(CartItem).filter(
        CartItem.cart_id == cart.id
    ).all()

    print("ITEMS FOUND:", len(items))

    for item in items:
        print(
            "ITEM:",
            item.id,
            item.cart_id,
            item.product_id,
            item.quantity
        )

    result = []
    grand_total = 0

    for item in items:

        product = db.query(Product).filter(
            Product.id == item.product_id
        ).first()

        if not product:
            continue

        total = item.quantity * product.price

        result.append({
            "id": item.id,
            "product_id": product.id,
            "name": product.name,
            "price": product.price,
            "image": product.image,
            "quantity": item.quantity,
            "total": total
        })

        grand_total += total

    print("RETURNING ITEMS:", len(result))
    print("=========================\n")

    return {
        "items": result,
        "grand_total": grand_total,
        "item_count": len(result)
    }

# ================= ADD TO CART =================
@router.post("/add")
def add_to_cart(
    data: CartItemCreate,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    print("=== ADD TO CART DEBUG ===")
    print("USER ID:", user.id)
    print("PRODUCT ID:", data.product_id)

    product = db.query(Product).filter(
        Product.id == data.product_id
    ).first()

    print("PRODUCT FOUND:", product)

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    cart = get_or_create_cart(db, user.id)

    print("CART ID:", cart.id)

    existing = db.query(CartItem).filter(
        CartItem.cart_id == cart.id,
        CartItem.product_id == data.product_id
    ).first()

    print("EXISTING ITEM:", existing)

    if existing:
        existing.quantity += data.quantity
        print("UPDATED EXISTING ITEM")
    else:
        new_item = CartItem(
            cart_id=cart.id,
            product_id=data.product_id,
            quantity=data.quantity
        )
        db.add(new_item)
        print("NEW ITEM ADDED:", new_item)

    db.commit()

    print("COMMIT DONE")

    items = db.query(CartItem).filter(
        CartItem.cart_id == cart.id
    ).all()

    print("AFTER COMMIT ITEMS:", len(items))

    for item in items:
        print(
            "ITEM:",
            item.id,
            item.cart_id,
            item.product_id,
            item.quantity
        )

    return {"message": "Added to cart"}
# ================= UPDATE =================
@router.put("/{item_id}")
def update_quantity(
    item_id: int,
    data: UpdateQuantity,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    item = db.query(CartItem).filter(CartItem.id == item_id).first()

    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    cart = get_or_create_cart(db, user.id)

    if item.cart_id != cart.id:
        raise HTTPException(status_code=403, detail="Not allowed")

    if data.quantity <= 0:
        db.delete(item)
    else:
        item.quantity = data.quantity

    db.commit()
    return {"message": "Updated"}


# ================= DELETE =================
@router.delete("/{item_id}")
def remove_item(
    item_id: int,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):

    item = db.query(CartItem).filter(CartItem.id == item_id).first()

    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    cart = get_or_create_cart(db, user.id)

    if item.cart_id != cart.id:
        raise HTTPException(status_code=403, detail="Not allowed")

    db.delete(item)
    db.commit()

    return {"message": "Removed"}