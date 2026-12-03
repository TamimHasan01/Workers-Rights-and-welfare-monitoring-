# Workers' Rights & Welfare Monitoring System (WRWMS)

A full-stack case management, complaint intake, and workplace welfare monitoring platform built with **Angular 18+** (Frontend) and **FastAPI + SQLAlchemy + PostgreSQL/SQLite** (Backend).

> **Demo Disclaimer:** This demonstration uses synthetic data created solely to test application functionality. It does not represent actual workers, employers, complaints, districts, or verified labour-rights conditions in Bangladesh.

---

## Project Structure

```text
wrwms-fullstack/
├── backend/                  # FastAPI REST API + Auth + Analytics
│   ├── app/
│   │   ├── main.py           # FastAPI entry point & CORS
│   │   ├── database.py       # SQLAlchemy engine & session
│   │   ├── models.py         # Database tables (Users, Workers, Workplaces, Complaints, Cases, History, Investigations)
│   │   ├── schemas.py        # Pydantic request/response models
│   │   ├── auth.py           # JWT auth & Role-Based Access Control (RBAC)
│   │   ├── seed.py           # Synthetic demo data seeder
│   │   └── routers/
│   │       ├── public.py     # Public complaint intake & case tracking
│   │       ├── auth.py       # Staff login & profile
│   │       ├── cases.py      # Case management, assignment, status transitions & investigation logs
│   │       └── analytics.py  # Aggregated KPIs, district & category stats (PII masked)
│   ├── requirements.txt
│   └── .env.example
└── frontend/                 # Angular 18 Standalone + Tailwind CSS UI
    ├── angular.json
    ├── package.json
    ├── tailwind.config.js
    └── src/
        ├── index.html
        ├── styles.css
        ├── main.ts
        └── app/
            ├── app.component.ts
            ├── app.routes.ts
            ├── core/
            │   ├── models/wrwms.models.ts
            │   └── services/api.service.ts
            └── features/
                ├── public/
                │   ├── landing.component.ts
                │   ├── submit-complaint.component.ts
                │   └── track-case.component.ts
                ├── auth/
                │   └── login.component.ts
                └── staff/
                    ├── staff-layout.component.ts
                    ├── dashboard.component.ts
                    ├── case-list.component.ts
                    └── case-detail.component.ts
```

---

## Quick Start

### 1. Backend (FastAPI)
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
- API Docs (Swagger UI): `http://localhost:8000/docs`
- Default Demo Accounts (Password for all: `demo1234`):
  - **Admin:** `admin@wrwms.org`
  - **Case Manager:** `manager@wrwms.org`
  - **Field Officer:** `officer@wrwms.org`
  - **Research Analyst:** `analyst@wrwms.org`

### 2. Frontend (Angular)
```bash
cd frontend
npm install
npm start
```
- Open browser at `http://localhost:4200`
