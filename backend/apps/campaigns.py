from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db

from apps.models import Campaign
from apps.schemas import CampaignCreate

router = APIRouter(
    prefix="/campaigns",
    tags=["Campaigns"]
)

# CREATE CAMPAIGN
@router.post("/")
def create_campaign(
    data: CampaignCreate,
    db: Session = Depends(get_db)
):

    campaign = Campaign(
        campaign_name=data.campaign_name,
        description=data.description,
        coupon_code=data.coupon_code,
        discount_percentage=data.discount_percentage,
        start_date=data.start_date,
        end_date=data.end_date
    )

    db.add(campaign)
    db.commit()

    return {
        "message": "Campaign Created"
    }

# GET ALL
@router.get("/")
def get_campaigns(
    db: Session = Depends(get_db)
):

    return db.query(Campaign).all()

# ANALYTICS
@router.get("/analytics")
def analytics(
    db: Session = Depends(get_db)
):

    campaigns = db.query(Campaign).all()

    total_campaigns = len(campaigns)

    active_campaigns = len([
        c for c in campaigns
        if c.is_active
    ])

    total_coupon_usage = sum(
        c.total_usage
        for c in campaigns
    )

    revenue_generated = sum(
        c.revenue_generated
        for c in campaigns
    )

    return {
        "total_campaigns": total_campaigns,
        "active_campaigns": active_campaigns,
        "coupon_usage": total_coupon_usage,
        "revenue_generated": revenue_generated
    }