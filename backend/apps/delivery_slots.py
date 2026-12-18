from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import datetime

from database import get_db
from apps.models import DeliverySlot

router = APIRouter(
    prefix="/delivery-slots",
    tags=["Delivery Slots"]
)

# ================= SCHEMA =================
class SlotCreate(BaseModel):
    slot_name: str
    start_time: str
    end_time: str
    available_capacity: int = 10


class SlotUpdateCapacity(BaseModel):
    available_capacity: int


# ================= CREATE SLOT (ADMIN) =================
@router.post("/create")
def create_slot(data: SlotCreate, db: Session = Depends(get_db)):

    slot = DeliverySlot(
        slot_name=data.slot_name,
        start_time=data.start_time,
        end_time=data.end_time,
        available_capacity=data.available_capacity
    )

    db.add(slot)
    db.commit()
    db.refresh(slot)

    return {
        "message": "Delivery slot created successfully",
        "slot_id": slot.id
    }


# ================= GET ALL SLOTS =================
@router.get("/all")
def get_all_slots(db: Session = Depends(get_db)):

    slots = db.query(DeliverySlot).all()

    return [
        {
            "id": s.id,
            "slot_name": s.slot_name,
            "start_time": s.start_time,
            "end_time": s.end_time,
            "available_capacity": s.available_capacity
        }
        for s in slots
    ]


# ================= DECREASE CAPACITY =================
@router.put("/book/{slot_id}")
def book_slot(slot_id: int, db: Session = Depends(get_db)):

    slot = db.query(DeliverySlot).filter(DeliverySlot.id == slot_id).first()

    if not slot:
        raise HTTPException(status_code=404, detail="Slot not found")

    if slot.available_capacity <= 0:
        raise HTTPException(status_code=400, detail="Slot is full")

    slot.available_capacity -= 1

    db.commit()

    return {
        "message": "Slot booked successfully",
        "remaining_capacity": slot.available_capacity
    }


# ================= RESET CAPACITY (OPTIONAL ADMIN) =================
@router.put("/reset/{slot_id}")
def reset_capacity(slot_id: int, data: SlotUpdateCapacity, db: Session = Depends(get_db)):

    slot = db.query(DeliverySlot).filter(DeliverySlot.id == slot_id).first()

    if not slot:
        raise HTTPException(status_code=404, detail="Slot not found")

    slot.available_capacity = data.available_capacity

    db.commit()

    return {
        "message": "Capacity updated",
        "new_capacity": slot.available_capacity
    }