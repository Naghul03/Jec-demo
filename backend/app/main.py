from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime, timedelta
from app.config import settings
from app.database import engine, Base, SessionLocal
from app.models.schema_models import Admin, User, Session as SessionModel, SecurityEvent, RiskHistory, DeceptionScenario, DeceptionInteraction, Incident
from app.auth.security import get_password_hash
from app.simulation.engine import simulation_engine

# Import routes
from app.routes import auth, dashboard, events, sessions, risk, deception, incidents, baselines, sources, simulation, reports

app = FastAPI(
    title="Sentinel Cybersecurity Operations Platform API",
    description="AI-Powered Agentless Insider Threat Detection with Explainable Risk Scoring and Threat-Triggered Deception.",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routes
app.include_router(auth.router)
app.include_router(dashboard.router)
app.include_router(events.router)
app.include_router(sessions.router)
app.include_router(risk.router)
app.include_router(deception.router)
app.include_router(incidents.router)
app.include_router(baselines.router)
app.include_router(sources.router)
app.include_router(simulation.router)
app.include_router(reports.router)

def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # Check if admin exists
        admin = db.query(Admin).filter(Admin.username == settings.ADMIN_EMAIL).first()
        if not admin:
            admin = Admin(
                username=settings.ADMIN_EMAIL,
                password_hash=get_password_hash(settings.ADMIN_PASSWORD)
            )
            db.add(admin)
            db.commit()

        # Seed Users if empty
        if db.query(User).count() == 0:
            u1 = User(user_token="USR-782", display_name="Ananya Raman", role="Finance Analyst", baseline_profile="Typical Hours: 08:30-18:30. Accesses Finance Portal & ERP reports. Infrastructure access: Rare.")
            u2 = User(user_token="USR-431", display_name="Rahul Kumar", role="HR Executive", baseline_profile="Typical Hours: 09:00-18:00. Accesses HR Portal & Employee Directory. Infrastructure access: None.")
            u3 = User(user_token="USR-204", display_name="Priya Menon", role="System Administrator", baseline_profile="Typical Hours: 24/7 On-Call. Accesses SSH Cluster, IAM Policy Engine, Syslog. High privileged baseline.")
            u4 = User(user_token="USR-519", display_name="Arjun Das", role="Software Engineer", baseline_profile="Typical Hours: 10:00-19:00. Accesses Git Repo, CI/CD Pipeline, Staging Environment.")
            u5 = User(user_token="USR-890", display_name="Sneha Raj", role="Operations Manager", baseline_profile="Typical Hours: 08:00-17:00. Accesses Operations Dashboard, Supply Chain Portal.")
            db.add_all([u1, u2, u3, u4, u5])
            db.commit()

            # Seed Sessions
            s1 = SessionModel(session_id="S-101", user_id=u1.id, source_context="Finance Subnet (192.168.10.14)", started_at=datetime.utcnow() - timedelta(hours=2), risk_score=12, anomaly_score=0.15, threat_confidence=0.05, status="ACTIVE")
            s2 = SessionModel(session_id="S-102", user_id=u1.id, source_context="Corporate VPN (198.51.100.77)", started_at=datetime.utcnow() - timedelta(minutes=45), risk_score=87, anomaly_score=0.93, threat_confidence=0.96, status="CRITICAL")
            s3 = SessionModel(session_id="S-103", user_id=u2.id, source_context="HR Internal Network (192.168.20.08)", started_at=datetime.utcnow() - timedelta(hours=1), risk_score=15, anomaly_score=0.18, threat_confidence=0.02, status="ACTIVE")
            s4 = SessionModel(session_id="S-104", user_id=u3.id, source_context="SSH Terminal Gateway (10.0.0.12)", started_at=datetime.utcnow() - timedelta(minutes=20), risk_score=18, anomaly_score=0.22, threat_confidence=0.00, status="ACTIVE")
            db.add_all([s1, s2, s3, s4])
            db.commit()

            # Seed Events for S-102
            e1 = SecurityEvent(session_id=s2.id, timestamp=datetime.utcnow() - timedelta(minutes=30), source_type="Authentication", event_type="Successful login from unusual context", target="Authentication SSO", result="Success", severity="Suspicious", anomaly_contribution=0.65, rule_contribution=12, risk_after_event=22)
            e2 = SecurityEvent(session_id=s2.id, timestamp=datetime.utcnow() - timedelta(minutes=22), source_type="SSH / Syslog", event_type="Repeated SSH authentication failures", target="Internal Server (10.0.4.12)", result="Failure", severity="High", anomaly_contribution=0.78, rule_contribution=15, risk_after_event=54)
            e3 = SecurityEvent(session_id=s2.id, timestamp=datetime.utcnow() - timedelta(minutes=15), source_type="Firewall", event_type="Accessed previously unseen system", target="Admin Server (10.0.1.5)", result="Success", severity="High", anomaly_contribution=0.85, rule_contribution=18, risk_after_event=71)
            e4 = SecurityEvent(session_id=s2.id, timestamp=datetime.utcnow() - timedelta(minutes=8), source_type="Cloud IAM", event_type="Privilege-related access attempt", target="Restricted Infrastructure IAM", result="Denied", severity="Critical", anomaly_contribution=0.93, rule_contribution=20, risk_after_event=87)
            db.add_all([e1, e2, e3, e4])

            # Seed Risk History
            rh1 = RiskHistory(session_id=s2.id, timestamp=datetime.utcnow() - timedelta(minutes=30), previous_score=10, new_score=22, reason="Unusual login time (+12)")
            rh2 = RiskHistory(session_id=s2.id, timestamp=datetime.utcnow() - timedelta(minutes=22), previous_score=22, new_score=54, reason="Repeated SSH failures (+15, +17 ML)")
            rh3 = RiskHistory(session_id=s2.id, timestamp=datetime.utcnow() - timedelta(minutes=15), previous_score=54, new_score=71, reason="New infrastructure target (+18)")
            rh4 = RiskHistory(session_id=s2.id, timestamp=datetime.utcnow() - timedelta(minutes=8), previous_score=71, new_score=87, reason="Privilege escalation attempt (+20)")
            db.add_all([rh1, rh2, rh3, rh4])

            # Seed Deception Scenarios
            sc1 = DeceptionScenario(scenario_name="Fake SSH Environment", scenario_type="fake_ssh", status="Standby")
            sc2 = DeceptionScenario(scenario_name="Fake Admin Console", scenario_type="fake_admin", status="Activated", triggered_at=datetime.utcnow() - timedelta(minutes=5), related_session_id=s2.id)
            sc3 = DeceptionScenario(scenario_name="Fake Sensitive Data Repository", scenario_type="fake_repo", status="Standby")
            db.add_all([sc1, sc2, sc3])
            db.commit()

            # Seed Decoy Interactions
            di1 = DeceptionInteraction(scenario_id=sc2.id, session_id=s2.id, timestamp=datetime.utcnow() - timedelta(minutes=4), interaction_type="Attempted Privileged Config Reconfiguration", description="Attempted unauthorized sudo access on decoy console host admin-decoy-01.local", severity="Critical")
            di2 = DeceptionInteraction(scenario_id=sc2.id, session_id=s2.id, timestamp=datetime.utcnow() - timedelta(minutes=3), interaction_type="Attempted Admin Password Hash Dump", description="Attempted extraction of mock privilege database shadow credentials", severity="Critical")
            db.add_all([di1, di2])

            # Seed Incident
            inc = Incident(incident_code="INC-2026-001", session_id=s2.id, title="Critical Insider Privilege Escalation Attempt in Session S-102", severity="Critical", status="Investigating", created_at=datetime.utcnow() - timedelta(minutes=5))
            db.add(inc)
            db.commit()

    except Exception as e:
        print(f"[Seed Error] {e}")
    finally:
        db.close()

@app.on_event("startup")
def startup_event():
    seed_database()
    simulation_engine.start()

@app.get("/")
def root():
    return {
        "platform": "Sentinel Insider Threat Platform API",
        "status": "Operational",
        "version": "1.0.0",
        "agentless": True,
        "docs_url": "/docs"
    }
