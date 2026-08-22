import numpy as np
from sklearn.ensemble import IsolationForest
import logging

logger = logging.getLogger("sentinel.ml")

class AnomalyDetector:
    def __init__(self):
        self.model = IsolationForest(contamination=0.1, random_state=42)
        self._train_baseline()

    def _train_baseline(self):
        # Generate 200 synthetic normal session feature vectors:
        # [login_time_dev, failed_auth_cnt, unique_targets, ssh_cnt, new_resource, sensitive_resource, priv_attempt]
        np.random.seed(42)
        n_samples = 200

        login_time_dev = np.random.uniform(0.0, 0.2, n_samples)   # Normal work hours
        failed_auth = np.random.poisson(0.2, n_samples)           # 0 or 1 failure
        unique_targets = np.random.randint(1, 3, n_samples)       # 1-2 usual apps
        ssh_cnt = np.random.choice([0, 1], p=[0.9, 0.1], size=n_samples) # Rare SSH
        new_resource = np.zeros(n_samples)
        sensitive_resource = np.random.choice([0, 1], p=[0.95, 0.05], size=n_samples)
        priv_attempt = np.zeros(n_samples)

        X_normal = np.column_stack([
            login_time_dev, failed_auth, unique_targets, ssh_cnt,
            new_resource, sensitive_resource, priv_attempt
        ])

        # Add 15 slightly anomalous samples to give standard variance
        X_anom = np.array([
            [0.8, 4, 6, 5, 1, 1, 1],
            [0.9, 5, 8, 7, 1, 1, 1],
            [0.7, 3, 5, 4, 1, 0, 1],
            [0.85, 6, 7, 6, 1, 1, 1]
        ])

        X_train = np.vstack([X_normal, X_anom])
        self.model.fit(X_train)
        logger.info("Isolation Forest anomaly detector model trained on synthetic organizational baselines.")

    def evaluate_session_features(self, features: dict) -> dict:
        """
        features input dict:
        {
          "login_time_dev": float (0.0 to 1.0),
          "failed_auth_cnt": int,
          "unique_targets": int,
          "ssh_cnt": int,
          "new_resource": int (0/1),
          "sensitive_resource": int (0/1),
          "priv_attempt": int (0/1)
        }
        Returns:
        {
          "anomaly_score": float (0.0 to 1.0),
          "is_anomalous": bool,
          "explanation": str
        }
        """
        vec = np.array([[
            features.get("login_time_dev", 0.0),
            features.get("failed_auth_cnt", 0),
            features.get("unique_targets", 1),
            features.get("ssh_cnt", 0),
            features.get("new_resource", 0),
            features.get("sensitive_resource", 0),
            features.get("priv_attempt", 0)
        ]])

        # decision_function returns negative values for anomalies, positive for normal
        raw_score = self.model.decision_function(vec)[0]
        # Normalize to 0.00 - 1.00 anomaly score where 1.0 is highest anomaly
        # Typically raw_score ranges from -0.35 (anomalous) to +0.25 (normal)
        norm_score = round(float(np.clip(1.0 - (raw_score + 0.35) / 0.60, 0.05, 0.98)), 2)

        reasons = []
        if features.get("login_time_dev", 0.0) > 0.5:
            reasons.append("Access time deviates from user baseline")
        if features.get("failed_auth_cnt", 0) >= 3:
            reasons.append(f"Elevated auth failure count ({features.get('failed_auth_cnt')})")
        if features.get("unique_targets", 1) >= 4:
            reasons.append("Unusual number of target systems accessed")
        if features.get("ssh_cnt", 0) >= 2:
            reasons.append("Uncommon SSH infrastructure connection sequence")
        if features.get("new_resource", 0) == 1:
            reasons.append("Access attempt to previously unseen organizational target")
        if features.get("priv_attempt", 0) == 1:
            reasons.append("Privilege-related system activity detected")

        explanation = "; ".join(reasons) if reasons else "Behavior conforms to expected operational baseline."

        return {
            "anomaly_score": norm_score,
            "is_anomalous": norm_score > 0.55,
            "explanation": explanation
        }

anomaly_detector = AnomalyDetector()
