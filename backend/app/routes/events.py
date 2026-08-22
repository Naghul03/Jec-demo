from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db, SessionLocal
from app.models.schema_models import SecurityEvent, Session as SessionModel, User
from app.schemas.schemas import SecurityEventOut
from app.auth.security import get_current_admin
import json
import asyncio

router = APIRouter(prefix="/api/events", tags=["events"])

@router.get("", response_model=List[SecurityEventOut])
def get_events(
    severity: Optional[str] = None,
    source: Optional[str] = None,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin)
):
    query = db.query(SecurityEvent)
    if severity and severity != "All":
        query = query.filter(SecurityEvent.severity == severity)
    if source and source != "All":
        query = query.filter(SecurityEvent.source_type == source)
    
    return query.order_by(SecurityEvent.timestamp.desc()).limit(limit).all()

@router.websocket("/ws")
async def websocket_events(websocket: WebSocket):
    await websocket.accept()
    last_id = 0
    try:
        while True:
            db = SessionLocal()
            try:
                new_events = db.query(SecurityEvent).filter(SecurityEvent.id > last_id).order_by(SecurityEvent.id.asc()).all()
                if new_events:
                    payload = []
                    for e in new_events:
                        sess = e.session
                        usr = sess.user if sess else None
                        payload.append({
                            "id": e.id,
                            "timestamp": e.timestamp.isoformat(),
                            "user_token": usr.user_token if usr else "USR-SYSTEM",
                            "session_id": sess.session_id if sess else "S-000",
                            "source_type": e.source_type,
                            "event_type": e.event_type,
                            "target": e.target,
                            "result": e.result,
                            "severity": e.severity,
                            "risk_after_event": e.risk_after_event
                        })
                        last_id = max(last_id, e.id)
                    await websocket.send_text(json.dumps({"type": "NEW_EVENTS", "data": payload}))
            finally:
                db.close()
            await asyncio.sleep(2)
    except WebSocketDisconnect:
        pass
