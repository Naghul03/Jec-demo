from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.schema_models import Session as SessionModel, SecurityEvent, User
from app.auth.security import get_current_admin

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

@router.get("/overview")
def get_dashboard_overview(db: Session = Depends(get_db), current_admin=Depends(get_current_admin)):
    sessions = db.query(SessionModel).all()
    
    total_sessions = len(sessions)
    normal_count = sum(1 for s in sessions if s.risk_score < 30 and s.status != "TERMINATED")
    elevated_count = sum(1 for s in sessions if 30 <= s.risk_score < 60 and s.status != "TERMINATED")
    high_count = sum(1 for s in sessions if 60 <= s.risk_score < 80 and s.status != "TERMINATED")
    critical_count = sum(1 for s in sessions if s.risk_score >= 80 or s.status in ["CRITICAL", "QUARANTINED"])

    # Highest risk session
    highest_risk_session = db.query(SessionModel).order_by(SessionModel.risk_score.desc()).first()

    highest_session_data = None
    if highest_risk_session:
        user = highest_risk_session.user
        highest_session_data = {
            "session_id": highest_risk_session.session_id,
            "user_token": user.user_token if user else "UNKNOWN",
            "display_name": user.display_name if user else "Unknown User",
            "role": user.role if user else "Unknown Role",
            "risk_score": highest_risk_session.risk_score,
            "status": highest_risk_session.status,
            "anomaly_score": highest_risk_session.anomaly_score,
            "threat_confidence": highest_risk_session.threat_confidence,
            "probable_intent": "Privilege Escalation" if highest_risk_session.risk_score >= 70 else "Reconnaissance"
        }

    # Recent events
    recent_events = db.query(SecurityEvent).order_by(SecurityEvent.timestamp.desc()).limit(8).all()
    recent_event_list = []
    for e in recent_events:
        sess = e.session
        usr = sess.user if sess else None
        recent_event_list.append({
            "id": e.id,
            "timestamp": e.timestamp.isoformat(),
            "user_token": usr.user_token if usr else "SYSTEM",
            "session_id": sess.session_id if sess else "N/A",
            "source_type": e.source_type,
            "activity": e.event_type,
            "target": e.target,
            "severity": e.severity,
            "risk_after_event": e.risk_after_event
        })

    return {
        "metrics": {
            "total_active_sessions": total_sessions,
            "normal_sessions": normal_count,
            "elevated_sessions": elevated_count,
            "high_risk_sessions": high_count,
            "critical_sessions": critical_count
        },
        "critical_session": highest_session_data,
        "recent_activity": recent_event_list
    }
