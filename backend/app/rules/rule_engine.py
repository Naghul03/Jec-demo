from typing import List, Dict

class SecurityRuleEngine:
    def __init__(self):
        self.rules = [
            {
                "id": "RULE_UNUSUAL_TIME",
                "name": "Unusual Login Time",
                "severity": "Medium",
                "points": 12,
                "description": "Session established outside typical employee baseline hours (08:30-18:30)"
            },
            {
                "id": "RULE_AUTH_FAILURES",
                "name": "Repeated Authentication Failures",
                "severity": "Medium",
                "points": 15,
                "description": "Multiple failed authentication / SSH credential attempts within a single session"
            },
            {
                "id": "RULE_UNSEEN_TARGET",
                "name": "New Infrastructure Target Access",
                "severity": "High",
                "points": 18,
                "description": "Access attempt to an infrastructure server never previously visited by this user role"
            },
            {
                "id": "RULE_PRIVILEGE_ATTEMPT",
                "name": "Privilege-Related Access Attempt",
                "severity": "Critical",
                "points": 20,
                "description": "Execution or request for administrative privilege escalation / system reconfiguration"
            },
            {
                "id": "RULE_SENSITIVE_ACCESS",
                "name": "Sensitive Resource Discovery",
                "severity": "High",
                "points": 16,
                "description": "Exploratory access to sensitive financial, customer, or executive repository categories"
            }
        ]

    def evaluate(self, event_type: str, target: str, result: str, user_role: str, event_history: List[dict]) -> List[dict]:
        triggered = []

        # Check unusual time
        has_unusual_time = any(e.get("event_type") == "Successful login from unusual context" for e in event_history) or (event_type == "Successful login from unusual context")
        if has_unusual_time:
            triggered.append(self.rules[0]) # RULE_UNUSUAL_TIME

        # Check auth failures
        fail_count = sum(1 for e in event_history if e.get("result") in ["Failure", "Denied"] or "failure" in e.get("event_type", "").lower())
        if result in ["Failure", "Denied"] or "failure" in event_type.lower():
            fail_count += 1
        if fail_count >= 2:
            triggered.append(self.rules[1]) # RULE_AUTH_FAILURES

        # Check unseen target / infrastructure probing
        is_infra = any(k in target.lower() for k in ["admin server", "internal server", "infra", "database", "ssh"])
        if is_infra and user_role not in ["System Administrator", "DevOps Engineer"]:
            triggered.append(self.rules[2]) # RULE_UNSEEN_TARGET

        # Check privilege attempt
        is_priv = any(k in event_type.lower() for k in ["privilege", "admin access", "restricted command", "sudo", "config"])
        if is_priv:
            triggered.append(self.rules[3]) # RULE_PRIVILEGE_ATTEMPT

        # Check sensitive access
        is_sensitive = any(k in target.lower() for k in ["customer", "financial", "confidential", "executive", "payroll", "secret"])
        if is_sensitive:
            triggered.append(self.rules[4]) # RULE_SENSITIVE_ACCESS

        # Deduplicate by rule id
        seen = set()
        unique_triggered = []
        for r in triggered:
            if r["id"] not in seen:
                seen.add(r["id"])
                unique_triggered.append(r)

        return unique_triggered

rule_engine = SecurityRuleEngine()
