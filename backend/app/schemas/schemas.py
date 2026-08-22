from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_email: str

class TokenData(BaseModel):
    email: Optional[str] = None

class LoginRequest(BaseModel):
    username: str
    password: str

class AdminOut(BaseModel):
    id: int
    username: str
    created_at: datetime

    class Config:
        from_attributes = True

class UserOut(BaseModel):
    id: int
    user_token: str
    display_name: str
    role: str
    baseline_profile: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class SecurityEventOut(BaseModel):
    id: int
    session_id: int
    timestamp: datetime
    source_type: str
    event_type: str
    target: str
    result: str
    severity: str
    anomaly_contribution: float
    rule_contribution: int
    risk_after_event: int

    class Config:
        from_attributes = True

class RiskHistoryOut(BaseModel):
    id: int
    session_id: int
    timestamp: datetime
    previous_score: int
    new_score: int
    reason: str

    class Config:
        from_attributes = True

class SessionOut(BaseModel):
    id: int
    session_id: str
    user_id: int
    source_context: str
    started_at: datetime
    ended_at: Optional[datetime] = None
    risk_score: int
    anomaly_score: float
    threat_confidence: float
    status: str
    user: Optional[UserOut] = None

    class Config:
        from_attributes = True

class SessionDetailOut(SessionOut):
    events: List[SecurityEventOut] = []
    risk_history: List[RiskHistoryOut] = []
    probable_intent: Optional[str] = "Normal Operations"
    probable_intent_confidence: Optional[float] = 0.0

class DeceptionInteractionOut(BaseModel):
    id: int
    scenario_id: int
    session_id: int
    timestamp: datetime
    interaction_type: str
    description: str
    severity: str

    class Config:
        from_attributes = True

class DeceptionScenarioOut(BaseModel):
    id: int
    scenario_name: str
    scenario_type: str
    status: str
    triggered_at: Optional[datetime] = None
    related_session_id: Optional[int] = None
    interactions: List[DeceptionInteractionOut] = []

    class Config:
        from_attributes = True

class IncidentOut(BaseModel):
    id: int
    incident_code: str
    session_id: int
    title: str
    severity: str
    status: str
    created_at: datetime
    resolved_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class ContainmentActionRequest(BaseModel):
    notes: Optional[str] = "Action taken by security administrator"

class ContainmentActionOut(BaseModel):
    id: int
    session_id: int
    action: str
    performed_by: str
    timestamp: datetime
    notes: Optional[str] = None

    class Config:
        from_attributes = True
