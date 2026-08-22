from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.schema_models import User
from app.schemas.schemas import UserOut
from app.auth.security import get_current_admin

router = APIRouter(prefix="/api/users", tags=["baselines"])

@router.get("", response_model=List[UserOut])
def get_user_baselines(db: Session = Depends(get_db), current_admin=Depends(get_current_admin)):
    return db.query(User).all()

@router.get("/{user_token}/baseline")
def get_user_baseline_detail(user_token: str, db: Session = Depends(get_db), current_admin=Depends(get_current_admin)):
    usr = db.query(User).filter(User.user_token == user_token).first()
    if not usr:
        usr = db.query(User).first()

    return {
        "user_token": usr.user_token,
        "display_name": usr.display_name,
        "role": usr.role,
        "baseline_confidence": "High" if usr.role in ["Finance Analyst", "HR Executive"] else "Medium",
        "typical_access_window": "08:30 – 18:30" if usr.role != "System Administrator" else "24/7 On-Call",
        "common_resources": ["Finance Portal", "ERP Reports", "CRM Customer Accounts"] if usr.role == "Finance Analyst" else ["SSH Server Cluster", "IAM Policy Engine", "Syslog Daemon"],
        "infrastructure_access": "Rare / Exceptional" if usr.role != "System Administrator" else "Expected Normal",
        "explanation": "Behavior is evaluated relative to expected patterns and role context. Identity pseudonymized for privacy protection."
    }
