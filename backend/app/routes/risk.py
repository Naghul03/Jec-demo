from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.schema_models import Session as SessionModel, SecurityEvent
from app.auth.security import get_current_admin
from app.rules.rule_engine import rule_engine
from app.ml.anomaly_detector import anomaly_detector
from app.risk.explainable_risk_engine import risk_engine

router = APIRouter(prefix="/api/risk", tags=["risk"])

@router.get("/{session_id}")
def get_risk_analysis(session_id: str, db: Session = Depends(get_db), current_admin=Depends(get_current_admin)):
    sess = db.query(SessionModel).filter(SessionModel.session_id == session_id).first()
    if not sess:
        try:
            sess = db.query(SessionModel).filter(SessionModel.id == int(session_id)).first()
        except ValueError:
            pass

    if not sess:
        raise HTTPException(status_code=404, detail="Session not found")

    events = db.query(SecurityEvent).filter(SecurityEvent.session_id == sess.id).all()
    user = sess.user

    # Format ML features from session
    ml_eval = anomaly_detector.evaluate_session_features({
        "login_time_dev": 0.75 if sess.risk_score > 30 else 0.1,
        "failed_auth_cnt": sum(1 for e in events if e.result == "Failure"),
        "unique_targets": len(set(e.target for e in events)),
        "ssh_cnt": sum(1 for e in events if "SSH" in e.source_type or "SSH" in e.event_type),
        "new_resource": 1 if any("unseen" in e.event_type.lower() for e in events) else 0,
        "sensitive_resource": 1 if any("sensitive" in e.target.lower() or "financial" in e.target.lower() for e in events) else 0,
        "priv_attempt": 1 if any("privilege" in e.event_type.lower() for e in events) else 0
    })

    # Triggered rules
    hist_dicts = [{"event_type": e.event_type, "result": e.result} for e in events]
    last_event = events[-1] if events else None
    last_type = last_event.event_type if last_event else "Normal"
    last_target = last_event.target if last_event else "Portal"
    last_res = last_event.result if last_event else "Success"

    triggered_rules = rule_engine.evaluate(last_type, last_target, last_res, user.role if user else "Analyst", hist_dicts)

    score, category, breakdown, intent, confidence = risk_engine.calculate_risk(
        sess.risk_score, ml_eval, triggered_rules, sess.threat_confidence > 0.8
    )

    return {
        "session_id": sess.session_id,
        "current_risk_score": sess.risk_score,
        "risk_category": category,
        "anomaly_signal": {
            "anomaly_score": ml_eval["anomaly_score"],
            "is_anomalous": ml_eval["is_anomalous"],
            "explanation": ml_eval["explanation"]
        },
        "rule_evidence": triggered_rules,
        "explainable_breakdown": breakdown,
        "probable_intent": intent,
        "intent_confidence": confidence
    }
