from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User, Complaint, Case, Workplace
from ..auth import get_current_user

router = APIRouter(prefix="/api/v1/analytics", tags=["Analytics & Reporting"])

@router.get("/summary")
def get_analytics_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # De-identified aggregated statistics only (safe for Research Analysts & all staff)
    total_complaints = db.query(func.count(Complaint.id)).scalar() or 0
    total_cases = db.query(func.count(Case.id)).scalar() or 0
    resolved_cases = db.query(func.count(Case.id)).filter(Case.status.in_(["Resolved", "Closed"])).scalar() or 0
    under_investigation = db.query(func.count(Case.id)).filter(Case.status == "Investigation").scalar() or 0
    pending_triage = db.query(func.count(Case.id)).filter(Case.status.in_(["Submitted", "Screening"])).scalar() or 0
    anonymous_count = db.query(func.count(Complaint.id)).filter(Complaint.anonymous == True).scalar() or 0

    by_category = (
        db.query(Complaint.category, func.count(Complaint.id))
        .group_by(Complaint.category)
        .order_by(func.count(Complaint.id).desc())
        .all()
    )

    by_district = (
        db.query(Complaint.district, func.count(Complaint.id))
        .group_by(Complaint.district)
        .order_by(func.count(Complaint.id).desc())
        .all()
    )

    by_status = (
        db.query(Case.status, func.count(Case.id))
        .group_by(Case.status)
        .all()
    )

    workplaces = db.query(Workplace).all()

    return {
        "disclaimer": "Synthetic demonstration dataset — counts represent reported allegations, not proven legal violations.",
        "kpis": {
            "total_complaints": total_complaints,
            "total_cases": total_cases,
            "pending_triage": pending_triage,
            "under_investigation": under_investigation,
            "resolved_cases": resolved_cases,
            "resolution_rate": round((resolved_cases / total_cases * 100), 1) if total_cases > 0 else 0,
            "anonymous_rate": round((anonymous_count / total_complaints * 100), 1) if total_complaints > 0 else 0
        },
        "by_category": [{"label": c[0], "count": c[1]} for c in by_category],
        "by_district": [{"label": d[0], "count": d[1]} for d in by_district],
        "by_status": [{"label": s[0], "count": s[1]} for s in by_status],
        "workplaces": [
            {
                "code": w.workplace_code,
                "name": w.display_name,
                "industry": w.industry,
                "district": w.district,
                "size_band": w.size_band
            }
            for w in workplaces
        ]
    }
