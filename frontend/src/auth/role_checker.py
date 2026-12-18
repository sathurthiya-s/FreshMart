from fastapi import HTTPException, Depends
from apps.jwt_handler import get_current_user

def admin_required(user=Depends(get_current_user)):
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    return user

def customer_required(user=Depends(get_current_user)):
    if user.role != "customer":
        raise HTTPException(status_code=403, detail="Customer only")
    return user