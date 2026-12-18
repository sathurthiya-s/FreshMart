from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from database import engine, Base

from apps.auth_router import router as auth_router
from apps.product_router import router as product_router
from apps.cart import router as cart_router
from apps.order import router as order_router
from apps.payment import router as payment_router
from apps.inventory_router import router as inventory_router
from apps.delivery_router import router as delivery_router
from apps.review import router as review_router
from apps.notifications import router as notification_router
from apps.ai_chat import router as ai_chat_router
from apps.coupon_router import router as coupon_router
from apps.wishlist_router import router as wishlist_router
from apps.rewards import router as rewards_router
from apps.returns_router import router as returns_router
from apps.delivery_slots import router as delivery_slots_router
from apps.recommendations import router as recommendation_router
from apps.campaigns import router as campaign_router
from apps.analytics import router as analytics_router


app = FastAPI(title="FreshMart API")

# DB
Base.metadata.create_all(bind=engine)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ROUTES
app.include_router(auth_router)
app.include_router(product_router)
app.include_router(cart_router)
app.include_router(order_router)
app.include_router(payment_router)
app.include_router(inventory_router)
app.include_router(delivery_router)
app.include_router(review_router)
app.include_router(notification_router)
app.include_router(ai_chat_router)
app.include_router(coupon_router)
app.include_router(wishlist_router)
app.include_router(rewards_router)
app.include_router(returns_router)
app.include_router(delivery_slots_router)
app.include_router(recommendation_router)
app.include_router(campaign_router)
app.include_router(analytics_router)

# STATIC
app.mount("/static", StaticFiles(directory="static"), name="static")

@app.get("/")
def home():
    return {"message": "FreshMart API Running"}