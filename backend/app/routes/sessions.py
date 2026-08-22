from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from app.database import get_db
from app.models.schema_models import Session as SessionModel, SecurityEvent, RiskHistory, ContainmentAction, User, DeceptionScenario
from app.schemas.schemas import SessionOut, SessionDetailOut, ContainmentActionRequest, ContainmentActionOut
from app.auth.security import get_current_admin
from app.risk.explainable_risk_engine import risk_engine

router = APIRouter(prefix="/api/sessions", tags=["sessions"])

@router.get("", response_model=List[SessionOut])
def get_sessions(db: Session = Depends(get_db), current_admin=Depends(get_current_admin)):
    return db.query(SessionModel).order_by(SessionModel.risk_score.desc()).all()

@router.get("/{session_id}", response_model=SessionDetailOut)
def get_session_detail(session_id: str, db: Session = Depends(get_db), current_admin=Depends(get_current_admin)):
    sess = db.query(SessionModel).filter(SessionModel.session_id == session_id).first()
    if not sess:
        # Try lookup by integer primary key
        try:
            int_id = int(session_id)
            sess = db.query(SessionModel).filter(SessionModel.id == int_id).first()
        except ValueError:
            pass

    if not sess:
        raise HTTPException(status_code=404, detail="Session not found")

    events = db.query(SecurityEvent).filter(SecurityEvent.session_id == sess.id).order_by(SecurityEvent.timestamp.asc()).all()
    rh = db.query(RiskHistory).filter(RiskHistory.session_id == sess.id).order_by(RiskHistory.timestamp.asc()).all()

    # Determine intent
    rules_dict = []
    if sess.risk_score >= 80:
        probable_intent = "Privilege Escalation"
        intent_conf = 0.88
    elif sess.risk_score >= 60:
        probable_intent = "Reconnaissance"
        intent_conf = 0.76
    elif sess.risk_score >= 35:
        probable_intent = "Credential Access Attempt"
        intent_conf = 0.68
    else:
        probable_intent = "Normal Operations"
        intent_conf = 0.95

    return {
        "id": sess.id,
        "session_id": sess.session_id,
        "user_id": sess.user_id,
        "source_context": sess.source_context,
        "started_at": sess.started_at,
        "ended_at": sess.ended_at,
        "risk_score": sess.risk_score,
        "anomaly_score": sess.anomaly_score,
        "threat_confidence": sess.threat_confidence,
        "status": sess.status,
        "user": sess.user,
        "events": events,
        "risk_history": rh,
        "probable_intent": probable_intent,
        "probable_intent_confidence": intent_conf
    }

@router.post("/{session_id}/quarantine", response_model=ContainmentActionOut)
def quarantine_session(session_id: str, req: ContainmentActionRequest, db: Session = Depends(get_db), current_admin=Depends(get_current_admin)):
    sess = db.query(SessionModel).filter(SessionModel.session_id == session_id).first()
    if not sess:
        try:
            sess = db.query(SessionModel).filter(SessionModel.id == int(session_id)).first()
        except ValueError:
            pass

    if not sess:
        raise HTTPException(status_code=404, detail="Session not found")

    sess.status = "QUARANTINED"
    
    action = ContainmentAction(
        session_id=sess.id,
        action="Quarantine Session",
        performed_by=current_admin.username,
        timestamp=datetime.utcnow(),
        notes=req.notes or "Isolated session; sensitive resources restricted."
    )
    db.add(action)
    db.commit()
    db.refresh(action)
    return action

@router.post("/{session_id}/terminate", response_model=ContainmentActionOut)
def terminate_session(session_id: str, req: ContainmentActionRequest, db: Session = Depends(get_db), current_admin=Depends(get_current_admin)):
    sess = db.query(SessionModel).filter(SessionModel.session_id == session_id).first()
    if not sess:
        try:
            sess = db.query(SessionModel).filter(SessionModel.id == int(session_id)).first()
        except ValueError:
            pass

    if not sess:
        raise HTTPException(status_code=404, detail="Session not found")

    sess.status = "TERMINATED"
    sess.ended_at = datetime.utcnow()

    action = ContainmentAction(
        session_id=sess.id,
        action="Terminate Session",
        performed_by=current_admin.username,
        timestamp=datetime.utcnow(),
        notes=req.notes or "Session token revoked; active connections forcefully terminated."
    )
    db.add(action)
    db.commit()
    db.refresh(action)
    return action
