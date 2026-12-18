from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter(prefix="/ai", tags=["AI Chat"])


# ================= REQUEST =================
class ChatRequest(BaseModel):
    message: str


# ================= SIMPLE AI RESPONSE (MOCK LOGIC) =================
@router.post("/chat")
def ai_chat(req: ChatRequest):

    msg = req.message.lower()

    # ---- ORDER HELP ----
    if "order" in msg:
        return {
            "response": "You can track your order from the Orders page. If payment is successful, order will be confirmed automatically."
        }

    # ---- PRODUCT HELP ----
    if "product" in msg or "price" in msg:
        return {
            "response": "You can browse products in the Products page. Use search to find items quickly."
        }

    # ---- DELIVERY ----
    if "delivery" in msg:
        return {
            "response": "Delivery status is updated in real-time under the Delivery section."
        }

    # ---- DEFAULT ----
    return {
        "response": "I can help you with orders, products, payments, and delivery tracking."
    }