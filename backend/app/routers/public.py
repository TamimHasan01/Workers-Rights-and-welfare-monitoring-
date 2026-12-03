import random
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Worker, Complaint, Case, CaseHistory
from ..schemas import ComplaintCreate, ComplaintReceipt, PublicCaseTrack

router = APIRouter(prefix="/api/v1/public", tags=["Public Worker Portal"])

def generate_code(prefix: str) -> str:
    year = datetime.utcnow().year
    rand_num = random.randint(1000, 9999)
    return f"{prefix}-{year}-{rand_num}"

@router.post("/complaints", response_model=ComplaintReceipt)
def submit_complaint(payload: ComplaintCreate, db: Session = Depends(get_db)):
    if not payload.consent_given:
        raise HTTPException(status_code=400, detail="Privacy notice consent is required before submission.")

    worker_id = None
    if not payload.anonymous:
        worker_code = generate_code("WRK")
        worker = Worker(
            worker_code=worker_code,
            name_optional=payload.worker_name,
            age_band=payload.age_band,
            gender=payload.gender,
            district=payload.district,
            contact_info=payload.contact_info,
            consent_status=payload.consent_given
        )
        db.add(worker)
        db.flush()
        worker_id = worker.id

    complaint_code = generate_code("CMP")
    complaint = Complaint(
        complaint_code=complaint_code,
        worker_id=worker_id,
        workplace_name_input=payload.workplace_name,
        district=payload.district,
        industry=payload.industry,
        category=payload.category,
        description=payload.description,
        incident_date=payload.incident_date,
        preferred_contact="Anonymous" if payload.anonymous else payload.preferred_contact,
        anonymous=payload.anonymous
    )
    db.add(complaint)
    db.flush()

    case_code = generate_code("CASE")
    new_case = Case(
        case_code=case_code,
        complaint_id=complaint.id,
        priority="High" if payload.category in ["Occupational Safety", "Harassment", "Child-Labour Concern"] else "Medium",
        status="Submitted"
    )
    db.add(new_case)
    db.flush()

    history = CaseHistory(
        case_id=new_case.id,
        old_status=None,
        new_status="Submitted",
        changed_by="Worker Intake Portal",
        reason="Complaint submitted via public portal."
    )
    db.add(history)
    db.commit()

    return {
        "complaint_code": complaint_code,
        "case_code": case_code,
        "status": "Submitted",
        "submitted_at": complaint.created_at,
        "message": "Your concern has been recorded safely. Save your Case Code to track status updates."
    }

@router.get("/track/{case_code}", response_model=PublicCaseTrack)
def track_case(case_code: str, db: Session = Depends(get_db)):
    case = db.query(Case).filter(Case.case_code == case_code.strip().upper()).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case code not found. Please verify and try again.")

    # Safe public updates only (never expose restricted internal notes or worker PII)
    safe_updates = [
        {
            "status": h.new_status,
            "date": h.changed_at,
            "note": f"Case status moved to {h.new_status}"
        }
        for h in case.history
    ]

    last_updated = case.history[0].changed_at if case.history else case.created_at

    return {
        "case_code": case.case_code,
        "complaint_code": case.complaint.complaint_code,
        "category": case.complaint.category,
        "district": case.complaint.district,
        "status": case.status,
        "submitted_at": case.created_at,
        "last_updated": last_updated,
        "public_updates": safe_updates
    }
