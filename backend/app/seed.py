from datetime import date, timedelta
from sqlalchemy.orm import Session
from .models import User, Workplace, Worker, Complaint, Case, CaseHistory, Investigation
from .auth import get_password_hash

def seed_demo_data(db: Session):
    if db.query(User).count() > 0:
        return

    # 1. Staff Users
    pwd = get_password_hash("demo1234")
    users = [
        User(name="Nusrat Jahan", email="admin@wrwms.org", password_hash=pwd, role="Admin"),
        User(name="Tanvir Ahmed", email="manager@wrwms.org", password_hash=pwd, role="Case Manager"),
        User(name="Rafiqul Islam", email="officer@wrwms.org", password_hash=pwd, role="Field Officer"),
        User(name="Dr. Farhana Kabir", email="analyst@wrwms.org", password_hash=pwd, role="Research Analyst"),
    ]
    db.add_all(users)
    db.flush()

    officer = users[2]
    manager = users[1]

    # 2. Fictional Workplaces
    workplaces = [
        Workplace(workplace_code="WP-DHK-01", display_name="Padma Knitwear Ltd. (Demo)", industry="RMG & Textiles", district="Dhaka", size_band="500-1000"),
        Workplace(workplace_code="WP-GZP-02", display_name="Meghna Apparels Co. (Demo)", industry="RMG & Textiles", district="Gazipur", size_band="1000+"),
        Workplace(workplace_code="WP-NRG-03", display_name="Shitalakshya Dyeing & Finishing (Demo)", industry="Textiles", district="Narayanganj", size_band="200-500"),
        Workplace(workplace_code="WP-CTG-04", display_name="Karnaphuli Footwear Mfg. (Demo)", industry="Leather & Footwear", district="Chattogram", size_band="500-1000"),
        Workplace(workplace_code="WP-SAV-05", display_name="Bongshi Agro Processing (Demo)", industry="Food & Beverage", district="Savar", size_band="100-200"),
    ]
    db.add_all(workplaces)

    # 3. Sample Complaints & Cases
    sample_records = [
        {
            "code": "CMP-2026-1001", "case": "CASE-2026-5001", "anon": False, "worker": "Rahim Uddin",
            "contact": "01700-000101", "district": "Gazipur", "industry": "RMG & Textiles",
            "wp": "Meghna Apparels Co. (Demo)", "cat": "Wage & Overtime", "status": "Investigation",
            "priority": "High", "desc": "Overtime allowance for the past two months has not been included in the monthly payslip for Sewing Line 4 operators."
        },
        {
            "code": "CMP-2026-1002", "case": "CASE-2026-5002", "anon": True, "worker": None,
            "contact": None, "district": "Dhaka", "industry": "RMG & Textiles",
            "wp": "Padma Knitwear Ltd. (Demo)", "cat": "Occupational Safety", "status": "Under Review",
            "priority": "Urgent", "desc": "Emergency exit stairwell on the 4th floor is partially blocked with fabric rolls and ventilation fans are non-functional."
        },
        {
            "code": "CMP-2026-1003", "case": "CASE-2026-5003", "anon": False, "worker": "Salma Akter",
            "contact": "01800-000202", "district": "Narayanganj", "industry": "Textiles",
            "wp": "Shitalakshya Dyeing & Finishing (Demo)", "cat": "Leave & Benefits", "status": "Resolved",
            "priority": "Medium", "desc": "Maternity leave benefit disbursement delayed beyond statutory timeline."
        },
        {
            "code": "CMP-2026-1004", "case": "CASE-2026-5004", "anon": True, "worker": None,
            "contact": None, "district": "Chattogram", "industry": "Leather & Footwear",
            "wp": "Karnaphuli Footwear Mfg. (Demo)", "cat": "Working Hours", "status": "Submitted",
            "priority": "Medium", "desc": "Mandatory night shifts scheduled consecutively without weekly rest day."
        },
        {
            "code": "CMP-2026-1005", "case": "CASE-2026-5005", "anon": False, "worker": "Kamrul Hasan",
            "contact": "01900-000303", "district": "Gazipur", "industry": "RMG & Textiles",
            "wp": "Meghna Apparels Co. (Demo)", "cat": "Harassment", "status": "Referred",
            "priority": "High", "desc": "Verbal intimidation reported by floor helpers during production target reviews."
        },
        {
            "code": "CMP-2026-1006", "case": "CASE-2026-5006", "anon": True, "worker": None,
            "contact": None, "district": "Savar", "industry": "Food & Beverage",
            "wp": "Bongshi Agro Processing (Demo)", "cat": "Occupational Safety", "status": "Screening",
            "priority": "High", "desc": "Lack of protective gloves and footwear in cold-storage packaging section."
        }
    ]

    for idx, r in enumerate(sample_records):
        worker_id = None
        if not r["anon"]:
            w = Worker(
                worker_code=f"WRK-2026-20{idx+1}",
                name_optional=r["worker"],
                age_band="25-34",
                district=r["district"],
                contact_info=r["contact"],
                consent_status=True
            )
            db.add(w)
            db.flush()
            worker_id = w.id

        cmp = Complaint(
            complaint_code=r["code"],
            worker_id=worker_id,
            workplace_name_input=r["wp"],
            district=r["district"],
            industry=r["industry"],
            category=r["cat"],
            description=r["desc"],
            incident_date=date.today() - timedelta(days=idx + 2),
            preferred_contact="Anonymous" if r["anon"] else "Phone Call",
            anonymous=r["anon"]
        )
        db.add(cmp)
        db.flush()

        cs = Case(
            case_code=r["case"],
            complaint_id=cmp.id,
            owner_user_id=officer.id if r["status"] in ["Investigation", "Under Review"] else None,
            priority=r["priority"],
            status=r["status"]
        )
        db.add(cs)
        db.flush()

        db.add(CaseHistory(
            case_id=cs.id,
            old_status=None,
            new_status="Submitted",
            changed_by="Worker Intake Portal",
            reason="Initial complaint registered."
        ))

        if r["status"] != "Submitted":
            db.add(CaseHistory(
                case_id=cs.id,
                old_status="Submitted",
                new_status=r["status"],
                changed_by=f"{manager.name} (Case Manager)",
                reason="Screened and routed per standard triage protocol."
            ))

        if r["status"] == "Investigation":
            db.add(Investigation(
                case_id=cs.id,
                officer_name=officer.name,
                activity_type="Worker Interview",
                notes_restricted="Conducted confidential off-site interview with 3 line operators; timecards reviewed."
            ))

    db.commit()
