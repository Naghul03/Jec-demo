from datetime import datetime
from sqlalchemy.orm import Session
from app.models.schema_models import DeceptionScenario, DeceptionInteraction, SecurityEvent, Session as SessionModel, Incident

class DeceptionOrchestrator:
    def check_and_trigger(self, db: Session, session: SessionModel, probable_intent: str, risk_score: int):
        """
        Triggers relevant deception scenario if risk >= 75 or intent matches.
        """
        if risk_score < 60:
            return None

        scenario_type = None
        if probable_intent == "Privilege Escalation":
            scenario_type = "fake_admin"
        elif probable_intent == "Sensitive Data Discovery":
            scenario_type = "fake_repo"
        elif probable_intent in ["Reconnaissance", "Credential Access Attempt"]:
            scenario_type = "fake_ssh"
        else:
            scenario_type = "fake_admin"

        scenario = db.query(DeceptionScenario).filter(DeceptionScenario.scenario_type == scenario_type).first()
        if scenario:
            scenario.status = "Activated"
            scenario.triggered_at = datetime.utcnow()
            scenario.related_session_id = session.id
            db.commit()
            db.refresh(scenario)
            return scenario
        return None

    def simulate_decoy_interaction(self, db: Session, session: SessionModel, scenario: DeceptionScenario):
        """
        Simulates suspicious interaction with activated decoy asset.
        """
        interactions_content = {
            "fake_admin": [
                ("Attempted Privileged Config Reconfiguration", "Attempted unauthorized sudo access on decoy console host admin-decoy-01.local"),
                ("Attempted Admin Password Hash Dump", "Attempted extraction of mock privilege database shadow credentials"),
                ("Decoy Audit Setting Override Attempt", "Attempted execution of system configuration override in decoy environment")
            ],
            "fake_ssh": [
                ("Guest SSH Probing Command", "Executed unauthorized discovery command 'cat /etc/passwd' on decoy SSH server"),
                ("Port Reconnaissance Probing", "Attempted internal port scan on decoy subnet 10.0.99.0/24"),
                ("Restricted Command Execution Attempt", "Attempted privilege escalation command 'sudo su' on decoy shell")
            ],
            "fake_repo": [
                ("Attempted Download of Decoy Customer Asset", "Accessed decoy asset 'customer_records_2026_confidential.csv'"),
                ("Executive Financial Report Access Attempt", "Opened bait document 'executive_financials_q3_draft.xlsx'"),
                ("Bulk Data Exfiltration Attempt", "Initiated mock zip export on decoy repository server")
            ]
        }

        content_list = interactions_content.get(scenario.scenario_type, interactions_content["fake_admin"])
        
        created_interactions = []
        for itype, desc in content_list:
            interaction = DeceptionInteraction(
                scenario_id=scenario.id,
                session_id=session.id,
                timestamp=datetime.utcnow(),
                interaction_type=itype,
                description=desc,
                severity="Critical"
            )
            db.add(interaction)
            created_interactions.append(interaction)

        scenario.status = "Triggered"
        session.threat_confidence = 0.96 # Boost to 96% confidence
        session.risk_score = max(session.risk_score, 87)
        session.status = "ELEVATED"

        # Create or update Incident
        existing_inc = db.query(Incident).filter(Incident.session_id == session.id).first()
        if not existing_inc:
            inc_code = f"INC-2026-0{session.id:02d}"
            inc = Incident(
                incident_code=inc_code,
                session_id=session.id,
                title=f"High-Confidence Threat: Decoy Interaction Confirmed in Session {session.session_id}",
                severity="Critical",
                status="Investigating",
                created_at=datetime.utcnow()
            )
            db.add(inc)

        db.commit()
        return created_interactions

deception_orchestrator = DeceptionOrchestrator()
