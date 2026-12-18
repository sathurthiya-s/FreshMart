from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from apps.models import RewardPoints
from apps.jwt_handler import get_current_user

router = APIRouter(prefix="/rewards", tags=["Rewards"])


# ================= GET BALANCE =================
@router.get("/")
def get_rewards(db: Session = Depends(get_db), user=Depends(get_current_user)):

    rewards = db.query(RewardPoints).filter(
        RewardPoints.user_id == user.id
    ).all()

    total_earned = sum(r.points_earned for r in rewards)
    total_used = sum(r.points_used for r in rewards)

    return {
        "earned": total_earned,
        "used": total_used,
        "balance": total_earned - total_used
    }