from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.schema_models import DeceptionScenario, DeceptionInteraction, Session as SessionModel
from app.schemas.schemas import DeceptionScenarioOut, DeceptionInteractionOut
from app.auth.security import get_current_admin

router = APIRouter(prefix="/api/deception", tags=["deception"])

@router.get("/scenarios", response_model=List[DeceptionScenarioOut])
def get_scenarios(db: Session = Depends(get_db), current_admin=Depends(get_current_admin)):
    scenarios = db.query(DeceptionScenario).all()
    out = []
    for sc in scenarios:
        interactions = db.query(DeceptionInteraction).filter(DeceptionInteraction.scenario_id == sc.id).order_by(DeceptionInteraction.timestamp.desc()).all()
        out.append({
            "id": sc.id,
            "scenario_name": sc.scenario_name,
            "scenario_type": sc.scenario_type,
            "status": sc.status,
            "triggered_at": sc.triggered_at,
            "related_session_id": sc.related_session_id,
            "interactions": interactions
        })
    return out

@router.post("/trigger/{scenario_type}")
def trigger_deception_manually(scenario_type: str, session_id: str = "S-102", db: Session = Depends(get_db), current_admin=Depends(get_current_admin)):
    sc = db.query(DeceptionScenario).filter(DeceptionScenario.scenario_type == scenario_type).first()
    if not sc:
        raise HTTPException(status_code=404, detail="Deception scenario type not found")

    sess = db.query(SessionModel).filter(SessionModel.session_id == session_id).first()
    if not sess:
        sess = db.query(SessionModel).first()

    sc.status = "Activated"
    sc.related_session_id = sess.id if sess else None

    # Simulate interaction
    from app.deception.orchestrator import deception_orchestrator
    if sess:
        deception_orchestrator.simulate_decoy_interaction(db, sess, sc)

    return {"message": f"Deception scenario '{sc.scenario_name}' activated and decoy interaction logged.", "status": sc.status}
