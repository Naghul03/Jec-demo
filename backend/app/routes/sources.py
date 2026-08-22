from fastapi import APIRouter, Depends
from app.auth.security import get_current_admin

router = APIRouter(prefix="/api/sources", tags=["sources"])

@router.get("")
def get_agentless_sources(current_admin=Depends(get_current_admin)):
    return {
        "architecture_summary": "Agentless collection extracts security telemetry directly from organizational infrastructure APIs, Syslog, and SSO audit logs without endpoint agent software.",
        "agentless_badge": "No Endpoint Agent Required",
        "sources": [
            {
                "id": "src-auth",
                "name": "Authentication / SSO Service",
                "type": "Identity Provider",
                "status": "Connected",
                "last_event": "2 seconds ago",
                "events_today": 1420,
                "health": "Optimal",
                "description": "Collects Okta / Azure AD / OAuth auth audit trails"
            },
            {
                "id": "src-ssh",
                "name": "SSH / Syslog Infrastructure",
                "type": "Linux System Audit",
                "status": "Connected",
                "last_event": "5 seconds ago",
                "events_today": 890,
                "health": "Optimal",
                "description": "Ingests rsyslog and SSH auth daemon logs"
            },
            {
                "id": "src-fw",
                "name": "Firewall Gateway",
                "type": "Network Gateway",
                "status": "Connected",
                "last_event": "1 second ago",
                "events_today": 5120,
                "health": "Optimal",
                "description": "Monitors internal subnet transitions & target IP connections"
            },
            {
                "id": "src-vpn",
                "name": "Corporate VPN Gateway",
                "type": "Remote Access",
                "status": "Connected",
                "last_event": "12 seconds ago",
                "events_today": 630,
                "health": "Optimal",
                "description": "Ingests WireGuard / OpenVPN session metadata & client IPs"
            },
            {
                "id": "src-app",
                "name": "Application Audit Logs",
                "type": "Business Logic Audit",
                "status": "Connected",
                "last_event": "4 seconds ago",
                "events_today": 2340,
                "health": "Optimal",
                "description": "Tracks ERP, CRM, and Finance portal data queries"
            },
            {
                "id": "src-cloud",
                "name": "Cloud IAM Audit Trail",
                "type": "Cloud Infrastructure",
                "status": "Simulated / Connected",
                "last_event": "8 seconds ago",
                "events_today": 1105,
                "health": "Optimal",
                "description": "Collects CloudTrail / GCP Audit log events"
            }
        ]
    }
