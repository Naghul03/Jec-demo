from sqlalchemy import Column, Integer, String, Float, DateTime, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base

class Admin(Base):
    __tablename__ = "admins"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(100), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    user_token = Column(String(50), unique=True, index=True, nullable=False) # e.g. USR-782
    display_name = Column(String(100), nullable=False)                       # e.g. Ananya Raman
    role = Column(String(100), nullable=False)                               # e.g. Finance Analyst
    baseline_profile = Column(Text, nullable=True)                          # JSON or text description
    created_at = Column(DateTime, default=datetime.utcnow)

    sessions = relationship("Session", back_populates="user")

class Session(Base):
    __tablename__ = "sessions"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String(50), unique=True, index=True, nullable=False) # e.g. S-102
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    source_context = Column(String(100), nullable=False)                     # e.g. Corporate VPN (192.168.1.45)
    started_at = Column(DateTime, default=datetime.utcnow)
    ended_at = Column(DateTime, nullable=True)
    risk_score = Column(Integer, default=10)                                 # 0 to 100
    anomaly_score = Column(Float, default=0.15)                             # 0.0 to 1.0
    threat_confidence = Column(Float, default=0.0)                          # 0.0 to 1.0 (or 0-100%)
    status = Column(String(50), default="ACTIVE")                            # ACTIVE, ELEVATED, QUARANTINED, TERMINATED

    user = relationship("User", back_populates="sessions")
    events = relationship("SecurityEvent", back_populates="session")
    risk_history = relationship("RiskHistory", back_populates="session")

class SecurityEvent(Base):
    __tablename__ = "security_events"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("sessions.id"), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
    source_type = Column(String(50), nullable=False)                         # Authentication, SSH/Syslog, Firewall, VPN, App Audit, Cloud IAM
    event_type = Column(String(100), nullable=False)                        # Successful login, SSH authentication failure, Sensitive report access, etc.
    target = Column(String(150), nullable=False)                            # Finance Portal, Admin Server, Customer Records
    result = Column(String(50), nullable=False)                            # Success, Failure, Denied
    severity = Column(String(50), nullable=False)                           # Normal, Suspicious, High, Critical
    anomaly_contribution = Column(Float, default=0.0)
    rule_contribution = Column(Integer, default=0)
    risk_after_event = Column(Integer, default=10)

    session = relationship("Session", back_populates="events")

class RiskHistory(Base):
    __tablename__ = "risk_history"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("sessions.id"), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
    previous_score = Column(Integer, nullable=False)
    new_score = Column(Integer, nullable=False)
    reason = Column(String(255), nullable=False)

    session = relationship("Session", back_populates="risk_history")

class DeceptionScenario(Base):
    __tablename__ = "deception_scenarios"

    id = Column(Integer, primary_key=True, index=True)
    scenario_name = Column(String(100), nullable=False)                     # SSH Decoy, Admin Environment, Sensitive Data Repository
    scenario_type = Column(String(50), nullable=False)                      # fake_ssh, fake_admin, fake_repo
    status = Column(String(50), default="Standby")                           # Standby, Activated, Triggered
    triggered_at = Column(DateTime, nullable=True)
    related_session_id = Column(Integer, ForeignKey("sessions.id"), nullable=True)

class DeceptionInteraction(Base):
    __tablename__ = "deception_interactions"

    id = Column(Integer, primary_key=True, index=True)
    scenario_id = Column(Integer, ForeignKey("deception_scenarios.id"), nullable=False)
    session_id = Column(Integer, ForeignKey("sessions.id"), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
    interaction_type = Column(String(100), nullable=False)                  # Attempted privileged command, Credential validation, File access
    description = Column(Text, nullable=False)
    severity = Column(String(50), default="Critical")

class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    incident_code = Column(String(50), unique=True, index=True, nullable=False) # e.g. INC-2026-001
    session_id = Column(Integer, ForeignKey("sessions.id"), nullable=False)
    title = Column(String(255), nullable=False)
    severity = Column(String(50), nullable=False)                           # High, Critical
    status = Column(String(50), default="Investigating")                     # Investigating, Contained, Resolved
    created_at = Column(DateTime, default=datetime.utcnow)
    resolved_at = Column(DateTime, nullable=True)

class ContainmentAction(Base):
    __tablename__ = "containment_actions"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("sessions.id"), nullable=False)
    action = Column(String(100), nullable=False)                            # Quarantine Session, Restrict Sensitive Access, Terminate Session
    performed_by = Column(String(100), nullable=False)                      # Admin email or System
    timestamp = Column(DateTime, default=datetime.utcnow)
    notes = Column(Text, nullable=True)
