# Sentinel — AI-Powered Agentless Insider Threat Detection Platform

> **Hackathon Prototype**: Agentless Telemetry Collection, Privacy-Conscious Identity & Session Tracking, Hybrid ML (Isolation Forest) + Rule Engine Anomaly Detection, Explainable Dynamic Risk Scoring, Threat-Triggered Deception Environments, and Evidence-Based Session Containment.

---

## 🚀 Quick Start Guide

### Prerequisites
- Python 3.10+
- Node.js v18+ & npm
- MySQL Server (Port 3306) with database `cyber` (automatic fallback to SQLite `cyber.db` if MySQL server is offline).

---

### 1. Backend Setup (FastAPI + Python)

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Run FastAPI server
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

- API Base URL: `http://localhost:8000/api`
- OpenAPI Docs: `http://localhost:8000/docs`
- Default Admin Login Credentials:
  - **Email**: `admin@sentinel.local`
  - **Password**: `admin123`

---

### 2. Frontend Setup (React + Vite)

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

- Web App UI: `http://localhost:5173`

---

## 🛡️ Core Platform Innovation Pipeline

```
ORGANIZATIONAL TELEMETRY (SSO, SSH, Firewall, VPN, App Audit, Cloud IAM)
            ↓
  AGENTLESS COLLECTION & DATA NORMALIZATION
            ↓
 PRIVACY-CONSCIOUS IDENTITY & SESSION CONTEXT (e.g. Session S-102 for USR-782)
            ↓
  HYBRID DETECTION (scikit-learn Isolation Forest ML + Security Rule Engine)
            ↓
   EXPLAINABLE DYNAMIC RISK SCORING (0-100 Math Breakdown)
            ↓
 PROBABLE THREAT INTENT CLASSIFICATION (Recon / PrivEsc / Data Discovery)
            ↓
  THREAT-TRIGGERED DECEPTION (Fake SSH / Admin Console / Sensitive Data Repo)
            ↓
    EVIDENCE-BASED SESSION CONTAINMENT (Quarantine / Terminate Session)
```

---

## ⚡ Demo Simulation Controls & Hackathon Workflow

In the application top bar, use the **Demo Simulation Controller**:
1. Click **⚡ Full Attack Story Demo** to execute the 15-step guided hackathon demonstration on Session `S-102` (`USR-782`).
2. Watch real-time risk escalation: **10 → 22 → 54 → 71 → 87**.
3. Inspect **Risk Analysis** page to review explicit score math (+12 Login Time, +15 SSH Failures, +18 New Infrastructure, +20 Privilege Attempt, +22 ML Anomaly).
4. Navigate to **Deception Center** to verify automatic activation of the **Fake Admin Environment** and decoy interaction logging boosting threat confidence to **96%**.
5. Go to **Sessions** page and click **Quarantine Session** or **Terminate Session** on `S-102` — observe that normal employee sessions (`S-101`) remain active and unaffected!
