from typing import List, Dict, Tuple

class ExplainableRiskEngine:
    def calculate_risk(
        self,
        current_score: int,
        ml_eval: dict,
        triggered_rules: List[dict],
        deception_interaction: bool = False
    ) -> Tuple[int, str, List[dict], str, float]:
        """
        Returns:
        (new_risk_score, risk_category, score_breakdown, probable_intent, intent_confidence)
        """
        breakdown = []

        # Base starting score is minimum 10
        total_points = 10
        breakdown.append({
            "source": "Baseline Session Access",
            "points": 10,
            "description": "Standard baseline risk for authenticated session"
        })

        # Rule contributions
        for rule in triggered_rules:
            pts = rule["points"]
            total_points += pts
            breakdown.append({
                "source": f"Security Rule: {rule['name']}",
                "points": pts,
                "description": rule["description"]
            })

        # ML contribution
        anom_score = ml_eval.get("anomaly_score", 0.15)
        if anom_score > 0.4:
            # Map anomaly score (0.4 to 1.0) to risk points (+10 to +22)
            ml_pts = int(round(10 + (anom_score - 0.4) * 20))
            total_points += ml_pts
            breakdown.append({
                "source": "ML Anomaly Detection Signal",
                "points": ml_pts,
                "description": f"Isolation Forest detected high behavioral anomaly (Score: {anom_score:.2f})"
            })

        # Deception Interaction contribution
        if deception_interaction:
            total_points += 25
            breakdown.append({
                "source": "Decoy Environment Interaction",
                "points": 25,
                "description": "Confirmed interaction with threat-triggered decoy honeypot asset"
            })

        # Cap score at 100
        final_score = min(100, total_points)

        # Categorize
        if final_score >= 80:
            category = "CRITICAL"
        elif final_score >= 60:
            category = "HIGH"
        elif final_score >= 30:
            category = "ELEVATED"
        else:
            category = "LOW"

        # Classify Probable Intent
        intent, confidence = self.classify_intent(triggered_rules, ml_eval, deception_interaction)

        return final_score, category, breakdown, intent, confidence

    def classify_intent(self, rules: List[dict], ml_eval: dict, deception_interaction: bool) -> Tuple[str, float]:
        rule_ids = [r["id"] for r in rules]

        if "RULE_PRIVILEGE_ATTEMPT" in rule_ids or deception_interaction:
            return "Privilege Escalation", 0.88 if deception_interaction else 0.82
        elif "RULE_SENSITIVE_ACCESS" in rule_ids:
            return "Sensitive Data Discovery", 0.79
        elif "RULE_UNSEEN_TARGET" in rule_ids or ml_eval.get("anomaly_score", 0) > 0.7:
            return "Reconnaissance", 0.74
        elif "RULE_AUTH_FAILURES" in rule_ids:
            return "Credential Access Attempt", 0.68
        else:
            return "Normal Operations", 0.95

risk_engine = ExplainableRiskEngine()
