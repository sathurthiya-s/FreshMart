from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from apps.models import Notification

router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"]
)

# GET ALL NOTIFICATIONS
@router.get("/")
def get_notifications(
    db: Session = Depends(get_db)
):

    notifications = db.query(Notification).order_by(
        Notification.id.desc()
    ).all()

    return notifications


# MARK AS READ
@router.put("/{id}")
def mark_as_read(
    id: int,
    db: Session = Depends(get_db)
):

    notification = db.query(Notification).filter(
        Notification.id == id
    ).first()

    if notification:

        notification.is_read = True

        db.commit()

    return {
        "message": "Notification Read"
    }