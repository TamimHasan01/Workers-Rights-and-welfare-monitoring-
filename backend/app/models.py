from datetime import datetime, date
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Date, Text, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False)  # Admin, Case Manager, Field Officer, Research Analyst
    active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Workplace(Base):
    __tablename__ = "workplaces"

    id = Column(Integer, primary_key=True, index=True)
    workplace_code = Column(String(30), unique=True, index=True, nullable=False)
    display_name = Column(String(150), nullable=False)
    industry = Column(String(100), nullable=False)
    district = Column(String(80), index=True, nullable=False)
    size_band = Column(String(50), nullable=False)

class Worker(Base):
    __tablename__ = "workers"

    id = Column(Integer, primary_key=True, index=True)
    worker_code = Column(String(30), unique=True, index=True, nullable=False)
    name_optional = Column(String(120), nullable=True)
    age_band = Column(String(30), nullable=True)
    gender = Column(String(30), nullable=True)
    district = Column(String(80), nullable=True)
    contact_info = Column(String(120), nullable=True)
    consent_status = Column(Boolean, default=True)

class Complaint(Base):
    __tablename__ = "complaints"

    id = Column(Integer, primary_key=True, index=True)
    complaint_code = Column(String(30), unique=True, index=True, nullable=False)
    worker_id = Column(Integer, ForeignKey("workers.id"), nullable=True)
    workplace_name_input = Column(String(150), nullable=True)
    district = Column(String(80), index=True, nullable=False)
    industry = Column(String(100), nullable=False)
    category = Column(String(80), index=True, nullable=False)
    description = Column(Text, nullable=False)
    incident_date = Column(Date, nullable=True)
    preferred_contact = Column(String(80), nullable=True)
    anonymous = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    worker = relationship("Worker")
    case = relationship("Case", back_populates="complaint", uselist=False)

class Case(Base):
    __tablename__ = "cases"

    id = Column(Integer, primary_key=True, index=True)
    case_code = Column(String(30), unique=True, index=True, nullable=False)
    complaint_id = Column(Integer, ForeignKey("complaints.id"), unique=True, nullable=False)
    owner_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    priority = Column(String(30), default="Medium")  # Low, Medium, High, Urgent
    status = Column(String(40), default="Submitted", index=True)
    # Statuses: Submitted, Screening, Under Review, Investigation, Referred, Action Pending, Resolved, Closed, Reopened
    due_date = Column(Date, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    closed_at = Column(DateTime, nullable=True)

    complaint = relationship("Complaint", back_populates="case")
    owner = relationship("User")
    history = relationship("CaseHistory", back_populates="case", order_by="CaseHistory.changed_at.desc()")
    investigations = relationship("Investigation", back_populates="case", order_by="Investigation.activity_date.desc()")

class CaseHistory(Base):
    __tablename__ = "case_history"

    id = Column(Integer, primary_key=True, index=True)
    case_id = Column(Integer, ForeignKey("cases.id"), nullable=False)
    old_status = Column(String(40), nullable=True)
    new_status = Column(String(40), nullable=False)
    changed_by = Column(String(120), nullable=False)
    reason = Column(Text, nullable=True)
    changed_at = Column(DateTime, default=datetime.utcnow)

    case = relationship("Case", back_populates="history")

class Investigation(Base):
    __tablename__ = "investigations"

    id = Column(Integer, primary_key=True, index=True)
    case_id = Column(Integer, ForeignKey("cases.id"), nullable=False)
    officer_name = Column(String(120), nullable=False)
    activity_type = Column(String(80), nullable=False)  # Field Visit, Worker Interview, Document Review, Employer Inquiry
    notes_restricted = Column(Text, nullable=False)
    activity_date = Column(DateTime, default=datetime.utcnow)

    case = relationship("Case", back_populates="investigations")

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_email = Column(String(150), nullable=False)
    action = Column(String(100), nullable=False)
    entity_type = Column(String(50), nullable=False)
    entity_id = Column(String(50), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
