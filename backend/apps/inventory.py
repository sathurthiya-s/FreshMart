from sqlalchemy.orm import Session
from apps.models import Product


def check_stock(db: Session, product_id: int, qty: int) -> bool:
    product = db.query(Product).filter(Product.id == product_id).first()

    if not product:
        return False

    return product.stock_quantity >= qty


def reduce_stock(db: Session, product_id: int, qty: int) -> bool:
    product = db.query(Product).filter(Product.id == product_id).first()

    if not product or product.stock_quantity < qty:
        return False

    product.stock_quantity -= qty
    db.commit()
    return True


def increase_stock(db: Session, product_id: int, qty: int) -> bool:
    product = db.query(Product).filter(Product.id == product_id).first()

    if not product:
        return False

    product.stock_quantity += qty
    db.commit()
    return True


def set_stock(db: Session, product_id: int, qty: int) -> bool:
    product = db.query(Product).filter(Product.id == product_id).first()

    if not product:
        return False

    product.stock_quantity = qty
    db.commit()
    return True