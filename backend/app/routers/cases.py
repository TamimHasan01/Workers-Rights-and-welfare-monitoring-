from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User, Case, Complaint, CaseHistory, Investigation, AuditLog
from ..schemas import CaseStatusUpdate, InvestigationCreate
from ..auth import get_current_user, require_roles

router = APIRouter(prefix="/api/v1/cases", tags=["Case Management"])

@router.get("")
def list_cases(
    status: Optional[str] = None,
    district: Optional[str] = None,
    category: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["Admin", "Case Manager", "Field Officer"]))
):
    query = db.query(Case).join(Complaint)

    # Field Officers see assigned cases
    if current_user.role == "Field Officer":
        query = query.filter(Case.owner_user_id == current_user.id)

    if status:
        query = query.filter(Case.status == status)
    if district:
        query = query.filter(Complaint.district == district)
    if category:
        query = query.filter(Complaint.category == category)

    cases = query.order_by(Case.created_at.desc()).all()

    result = []
    for c in cases:
        result.append({
            "id": c.id,
            "case_code": c.case_code,
            "complaint_code": c.complaint.complaint_code,
            "category": c.complaint.category,
            "district": c.complaint.district,
            "industry": c.complaint.industry,
            "workplace_name": c.complaint.workplace_name_input or "Not Specified",
            "anonymous": c.complaint.anonymous,
            "priority": c.priority,
            "status": c.status,
            "owner_name": c.owner.name if c.owner else "Unassigned",
            "owner_user_id": c.owner_user_id,
            "created_at": c.created_at
        })
    return result

@router.get("/staff/officers")
def list_officers(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["Admin", "Case Manager"]))
):
    officers = db.query(User).filter(User.role.in_(["Field Officer", "Case Manager"]), User.active == True).all()
    return [{"id": u.id, "name": u.name, "role": u.role} for u in officers]

@router.get("/{case_id}")
def get_case_detail(
    case_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["Admin", "Case Manager", "Field Officer"]))
):
    case = db.query(Case).filter(Case.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")

    if current_user.role == "Field Officer" and case.owner_user_id != current_user.id:
        raise HTTPException(status_code=403, detail="You are not assigned to this case.")

    worker_data = None
    if case.complaint.worker and not case.complaint.anonymous:
        w = case.complaint.worker
        worker_data = {
            "worker_code": w.worker_code,
            "name": w.name_optional or "Withheld",
            "age_band": w.age_band,
            "gender": w.gender,
            "contact": w.contact_info if current_user.role in ["Admin", "Case Manager"] else "***Masked***"
        }

    return {
        "id": case.id,
        "case_code": case.case_code,
        "priority": case.priority,
        "status": case.status,
        "owner_user_id": case.owner_user_id,
        "owner_name": case.owner.name if case.owner else "Unassigned",
        "created_at": case.created_at,
        "complaint": {
            "complaint_code": case.complaint.complaint_code,
            "category": case.complaint.category,
            "district": case.complaint.district,
            "industry": case.complaint.industry,
            "workplace_name": case.complaint.workplace_name_input or "Not Specified",
            "incident_date": case.complaint.incident_date,
            "description": case.complaint.description,
            "anonymous": case.complaint.anonymous,
            "preferred_contact": case.complaint.preferred_contact
        },
        "worker": worker_data,
        "history": [
            {
                "id": h.id,
                "old_status": h.old_status,
                "new_status": h.new_status,
                "changed_by": h.changed_by,
                "reason": h.reason,
                "changed_at": h.changed_at
            }
            for h in case.history
        ],
        "investigations": [
            {
                "id": inv.id,
                "officer_name": inv.officer_name,
                "activity_type": inv.activity_type,
                "notes_restricted": inv.notes_restricted,
                "activity_date": inv.activity_date
            }
            for inv in case.investigations
        ]
    }

@router.patch("/{case_id}/status")
def update_case_status(
    case_id: int,
    payload: CaseStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["Admin", "Case Manager"]))
):
    case = db.query(Case).filter(Case.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")

    old_status = case.status
    case.status = payload.new_status
    if payload.priority:
        case.priority = payload.priority
    if payload.owner_user_id is not None:
        case.owner_user_id = payload.owner_user_id
    if payload.new_status == "Closed":
        case.closed_at = datetime.utcnow()

    history = CaseHistory(
        case_id=case.id,
        old_status=old_status,
        new_status=payload.new_status,
        changed_by=f"{current_user.name} ({current_user.role})",
        reason=payload.reason
    )
    db.add(history)
    db.add(AuditLog(user_email=current_user.email, action=f"STATUS_{payload.new_status}", entity_type="Case", entity_id=case.case_code))
    db.commit()

    return {"message": "Case updated successfully", "status": case.status}

@router.post("/{case_id}/investigations")
def add_investigation_note(
    case_id: int,
    payload: InvestigationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(["Admin", "Case Manager", "Field Officer"]))
):
    case = db.query(Case).filter(Case.id == case_id).first()
    if not case:
        raise HTTPException(status_code=404, detail="Case not found")

    inv = Investigation(
        case_id=case.id,
        officer_name=current_user.name,
        activity_type=payload.activity_type,
        notes_restricted=payload.notes_restricted
    )
    db.add(inv)
    db.add(AuditLog(user_email=current_user.email, action="ADD_INVESTIGATION", entity_type="Case", entity_id=case.case_code))
    db.commit()

    return {"message": "Investigation activity recorded"}
