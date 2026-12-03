from datetime import datetime, date
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict

class ComplaintCreate(BaseModel):
    anonymous: bool = False
    worker_name: Optional[str] = None
    contact_info: Optional[str] = None
    preferred_contact: Optional[str] = "None"
    age_band: Optional[str] = "25-34"
    gender: Optional[str] = None
    district: str = Field(..., min_length=2)
    industry: str = Field(..., min_length=2)
    workplace_name: Optional[str] = None
    category: str = Field(..., min_length=2)
    incident_date: Optional[date] = None
    description: str = Field(..., min_length=10)
    consent_given: bool = True

class ComplaintReceipt(BaseModel):
    complaint_code: str
    case_code: str
    status: str
    submitted_at: datetime
    message: str

class PublicCaseTrack(BaseModel):
    case_code: str
    complaint_code: str
    category: str
    district: str
    status: str
    submitted_at: datetime
    last_updated: datetime
    public_updates: List[dict]

class CaseStatusUpdate(BaseModel):
    new_status: str
    priority: Optional[str] = None
    owner_user_id: Optional[int] = None
    reason: str = Field(..., min_length=3)

class InvestigationCreate(BaseModel):
    activity_type: str
    notes_restricted: str = Field(..., min_length=5)
