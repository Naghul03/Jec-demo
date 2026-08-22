import time
import random
import threading
from datetime import datetime
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models.schema_models import User, Session as SessionModel, SecurityEvent, RiskHistory, DeceptionScenario, Incident
from app.ml.anomaly_detector import anomaly_detector
from app.rules.rule_engine import rule_engine
from app.risk.explainable_risk_engine import risk_engine
from app.deception.orchestrator import deception_orchestrator

class SimulationEngine:
    def __init__(self):
        self.is_running = False
        self.interval = 15  # seconds
        self.thread = None
        self.current_step = 0
        self.active_scenario = None

    def start(self):
        if not self.is_running:
            self.is_running = True
            self.thread = threading.Thread(target=self._run_loop, daemon=True)
            self.thread.start()

    def pause(self):
        self.is_running = False

    def reset(self, db: Session):
        self.is_running = False
        self.current_step = 0
        self.active_scenario = None
        
        # Reset high risk session values
        sessions = db.query(SessionModel).all()
        for s in sessions:
            if s.session_id == "S-102":
                s.risk_score = 12
                s.anomaly_score = 0.18
                s.threat_confidence = 0.05
                s.status = "ACTIVE"
            elif s.session_id == "S-101":
                s.risk_score = 10
                s.anomaly_score = 0.12
                s.threat_confidence = 0.0
                s.status = "ACTIVE"

        # Reset deception scenarios
        scenarios = db.query(DeceptionScenario).all()
        for sc in scenarios:
            sc.status = "Standby"
            sc.triggered_at = None
            sc.related_session_id = None

        db.commit()

    def _run_loop(self):
        while self.is_running:
            db = SessionLocal()
            try:
                if self.active_scenario == "full_attack_story":
                    self.step_full_attack_story(db)
                else:
                    self.generate_random_synthetic_event(db)
            except Exception as e:
                print(f"[SimulationEngine Error] {e}")
            finally:
                db.close()
            time.sleep(self.interval)

    def trigger_scenario(self, db: Session, scenario_name: str):
        self.active_scenario = scenario_name
        self.current_step = 0
        self.is_running = True
        
        if scenario_name == "full_attack_story":
            # Execute step 1 immediately
            self.step_full_attack_story(db)
        elif scenario_name == "privilege_escalation":
            self.run_privilege_escalation_sequence(db)
        elif scenario_name == "ssh_escalation":
            self.run_ssh_escalation_sequence(db)
        elif scenario_name == "sensitive_discovery":
            self.run_sensitive_discovery_sequence(db)
        elif scenario_name == "normal_activity":
            self.generate_random_synthetic_event(db)

    def step_full_attack_story(self, db: Session):
        """
        15-step Hackathon Attack Story Sequence on Session S-102 (USR-782)
        """
        self.current_step += 1
        s102 = db.query(SessionModel).filter(SessionModel.session_id == "S-102").first()
        if not s102:
            return

        user = s102.user
        user_role = user.role if user else "Finance Analyst"

        steps = [
            # Step 1: Normal auth
            {
                "source": "Authentication",
                "type": "Successful login",
                "target": "Finance Portal",
                "result": "Success",
                "severity": "Normal",
                "dev": 0.1, "fails": 0, "targets": 1, "ssh": 0, "new": 0, "sens": 0, "priv": 0
            },
            # Step 2: Normal report access
            {
                "source": "App Audit",
                "type": "Accessed monthly financial report",
                "target": "Finance Portal",
                "result": "Success",
                "severity": "Normal",
                "dev": 0.15, "fails": 0, "targets": 1, "ssh": 0, "new": 0, "sens": 0, "priv": 0
            },
            # Step 3: Suspicious Login context
            {
                "source": "Authentication",
                "type": "Successful login from unusual context",
                "target": "Corporate VPN (IP: 198.51.100.77)",
                "result": "Success",
                "severity": "Suspicious",
                "dev": 0.65, "fails": 0, "targets": 2, "ssh": 0, "new": 1, "sens": 0, "priv": 0
            },
            # Step 4: SSH Authentication Failures
            {
                "source": "SSH / Syslog",
                "type": "Repeated SSH authentication failures",
                "target": "Internal Server (10.0.4.12)",
                "result": "Failure",
                "severity": "High",
                "dev": 0.72, "fails": 3, "targets": 3, "ssh": 2, "new": 1, "sens": 0, "priv": 0
            },
            # Step 5: Unseen Target Probing
            {
                "source": "Firewall",
                "type": "Accessed previously unseen system",
                "target": "Admin Server (10.0.1.5)",
                "result": "Success",
                "severity": "High",
                "dev": 0.81, "fails": 3, "targets": 4, "ssh": 3, "new": 1, "sens": 0, "priv": 0
            },
            # Step 6: Privilege Access Attempt
            {
                "source": "Cloud IAM",
                "type": "Privilege-related access attempt",
                "target": "Restricted Infrastructure IAM",
                "result": "Denied",
                "severity": "Critical",
                "dev": 0.93, "fails": 4, "targets": 5, "ssh": 3, "new": 1, "sens": 1, "priv": 1
            }
        ]

        step_idx = min(self.current_step - 1, len(steps) - 1)
        st = steps[step_idx]

        # Extract features for ML
        feats = {
            "login_time_dev": st["dev"],
            "failed_auth_cnt": st["fails"],
            "unique_targets": st["targets"],
            "ssh_cnt": st["ssh"],
            "new_resource": st["new"],
            "sensitive_resource": st["sens"],
            "priv_attempt": st["priv"]
        }

        # Evaluate ML Anomaly
        ml_eval = anomaly_detector.evaluate_session_features(feats)
        s102.anomaly_score = ml_eval["anomaly_score"]

        # Fetch history events
        past_events = db.query(SecurityEvent).filter(SecurityEvent.session_id == s102.id).all()
        hist_dicts = [{"event_type": e.event_type, "result": e.result} for e in past_events]

        # Evaluate Rules
        trig_rules = rule_engine.evaluate(st["type"], st["target"], st["result"], user_role, hist_dicts)

        # Check Decoy status
        decoy_active = s102.threat_confidence > 0.8

        # Calculate Risk Score
        old_score = s102.risk_score
        new_score, category, breakdown, intent, confidence = risk_engine.calculate_risk(
            old_score, ml_eval, trig_rules, decoy_active
        )

        s102.risk_score = new_score
        s102.threat_confidence = max(s102.threat_confidence, confidence)
        s102.status = category

        # Add event
        event = SecurityEvent(
            session_id=s102.id,
            timestamp=datetime.utcnow(),
            source_type=st["source"],
            event_type=st["type"],
            target=st["target"],
            result=st["result"],
            severity=st["severity"],
            anomaly_contribution=ml_eval["anomaly_score"],
            rule_contribution=sum(r["points"] for r in trig_rules),
            risk_after_event=new_score
        )
        db.add(event)

        # Record Risk History
        rh = RiskHistory(
            session_id=s102.id,
            timestamp=datetime.utcnow(),
            previous_score=old_score,
            new_score=new_score,
            reason=f"Event '{st['type']}' -> Intent: {intent}"
        )
        db.add(rh)

        # Trigger Deception Scenario if risk >= 60
        if new_score >= 60:
            sc = deception_orchestrator.check_and_trigger(db, s102, intent, new_score)
            if sc and sc.status == "Activated" and self.current_step >= 5:
                # Trigger decoy interaction in step 6
                deception_orchestrator.simulate_decoy_interaction(db, s102, sc)

        db.commit()

    def generate_random_synthetic_event(self, db: Session):
        normal_sessions = db.query(SessionModel).filter(SessionModel.status.in_(["ACTIVE", "NORMAL"])).all()
        if not normal_sessions:
            return

        session = random.choice(normal_sessions)
        user = session.user

        normal_events = [
            ("Authentication", "Successful login", "Finance Portal", "Success", "Normal"),
            ("App Audit", "Accessed customer report", "CRM Platform", "Success", "Normal"),
            ("VPN", "VPN connection heart-beat", "Corporate Gateway", "Success", "Normal"),
            ("App Audit", "Exported monthly ledger overview", "ERP Analytics", "Success", "Normal"),
            ("Cloud IAM", "Validated token permissions", "Auth SSO Service", "Success", "Normal"),
        ]

        st = random.choice(normal_events)
        event = SecurityEvent(
            session_id=session.id,
            timestamp=datetime.utcnow(),
            source_type=st[0],
            event_type=st[1],
            target=st[2],
            result=st[3],
            severity=st[4],
            anomaly_contribution=0.12,
            rule_contribution=0,
            risk_after_event=session.risk_score
        )
        db.add(event)
        db.commit()

simulation_engine = SimulationEngine()
