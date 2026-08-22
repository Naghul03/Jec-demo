from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.schema_models import Incident, Session as SessionModel, SecurityEvent, ContainmentAction
from app.schemas.schemas import IncidentOut
from app.auth.security import get_current_admin

router = APIRouter(prefix="/api/incidents", tags=["incidents"])

@router.get("", response_model=List[IncidentOut])
def get_incidents(db: Session = Depends(get_db), current_admin=Depends(get_current_admin)):
    return db.query(Incident).order_by(Incident.created_at.desc()).all()

@router.get("/{incident_id}")
def get_incident_detail(incident_id: str, db: Session = Depends(get_db), current_admin=Depends(get_current_admin)):
    inc = db.query(Incident).filter(Incident.incident_code == incident_id).first()
    if not inc:
        try:
            inc = db.query(Incident).filter(Incident.id == int(incident_id)).first()
        except ValueError:
            pass

    if not inc:
        raise HTTPException(status_code=404, detail="Incident not found")

    sess = db.query(SessionModel).filter(SessionModel.id == inc.session_id).first()
    events = db.query(SecurityEvent).filter(SecurityEvent.session_id == inc.session_id).order_by(SecurityEvent.timestamp.asc()).all()
    actions = db.query(ContainmentAction).filter(ContainmentAction.session_id == inc.session_id).all()

    return {
        "incident": inc,
        "session": sess,
        "user": sess.user if sess else None,
        "timeline_events": events,
        "containment_history": actions
    }
