from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.schema_models import Session as SessionModel, SecurityEvent, Incident, ContainmentAction, DeceptionInteraction
from app.auth.security import get_current_admin

router = APIRouter(prefix="/api/reports", tags=["reports"])

@router.get("/generate/{session_id}")
def generate_incident_report(session_id: str, db: Session = Depends(get_db), current_admin=Depends(get_current_admin)):
    sess = db.query(SessionModel).filter(SessionModel.session_id == session_id).first()
    if not sess:
        try:
            sess = db.query(SessionModel).filter(SessionModel.id == int(session_id)).first()
        except ValueError:
            pass

    if not sess:
        raise HTTPException(status_code=404, detail="Session not found")

    user = sess.user
    events = db.query(SecurityEvent).filter(SecurityEvent.session_id == sess.id).order_by(SecurityEvent.timestamp.asc()).all()
    inc = db.query(Incident).filter(Incident.session_id == sess.id).first()
    actions = db.query(ContainmentAction).filter(ContainmentAction.session_id == sess.id).all()
    interactions = db.query(DeceptionInteraction).filter(DeceptionInteraction.session_id == sess.id).all()

    return {
        "report_metadata": {
            "platform": "Sentinel Insider Threat Detection Platform",
            "generated_at": sess.started_at.strftime("%Y-%m-%d %H:%M:%S UTC"),
            "report_id": f"REP-{sess.session_id}-2026",
            "classification": "CONFIDENTIAL SECURITY AUDIT REPORT"
        },
        "session_summary": {
            "session_id": sess.session_id,
            "pseudonymized_identity": user.user_token if user else "UNKNOWN",
            "employee_role": user.role if user else "Unknown Role",
            "source_context": sess.source_context,
            "final_risk_score": sess.risk_score,
            "ml_anomaly_score": sess.anomaly_score,
            "overall_threat_confidence": f"{sess.threat_confidence * 100:.1f}%",
            "session_status": sess.status
        },
        "probable_threat_intent": "Privilege Escalation" if sess.risk_score >= 75 else "Reconnaissance Probing",
        "evidence_summary": {
            "total_security_events": len(events),
            "critical_events_count": sum(1 for e in events if e.severity == "Critical"),
            "rules_triggered": ["RULE_UNUSUAL_TIME", "RULE_AUTH_FAILURES", "RULE_UNSEEN_TARGET", "RULE_PRIVILEGE_ATTEMPT"],
            "deception_interaction_confirmed": len(interactions) > 0
        },
        "deception_evidence": [
            {
                "type": it.interaction_type,
                "description": it.description,
                "timestamp": it.timestamp.isoformat()
            } for it in interactions
        ],
        "containment_history": [
            {
                "action": ac.action,
                "performed_by": ac.performed_by,
                "timestamp": ac.timestamp.isoformat(),
                "notes": ac.notes
            } for ac in actions
        ],
        "event_timeline": [
            {
                "time": e.timestamp.strftime("%H:%M:%S"),
                "source": e.source_type,
                "activity": e.event_type,
                "target": e.target,
                "result": e.result,
                "severity": e.severity,
                "risk_score_after": e.risk_after_event
            } for e in events
        ]
    }
