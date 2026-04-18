from pydantic import BaseModel, Field, EmailStr
from datetime import datetime
from typing import Optional


# Auth Models
class UserCreate(BaseModel):
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    email: str
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


# Job Models
class JobBase(BaseModel):
    external_id: str
    title: Optional[str] = None
    company_name: Optional[str] = None
    location: Optional[str] = None
    job_url: Optional[str] = None
    description: Optional[str] = None
    posted_date: Optional[datetime] = None
    salary_min: Optional[str] = None
    salary_max: Optional[str] = None
    experience: Optional[str] = None
    work_type: Optional[str] = None
    remote_location: Optional[str] = None
    company_domain: Optional[str] = None
    employment_type: Optional[str] = None
    ai_core_responsibilities: Optional[str] = None
    ai_requirements_summary: Optional[str] = None
    enriched_data: Optional[dict] = None


class JobCreate(JobBase):
    pass


class Job(JobBase):
    id: int
    is_active: bool = True
    created_at: datetime

    class Config:
        from_attributes = True


class JobListResponse(BaseModel):
    total: int
    skip: int
    limit: int
    jobs: list[Job]


class WebhookPayload(BaseModel):
    eventType: str
    eventData: Optional[dict] = None
    resource: Optional[dict] = None


class HealthResponse(BaseModel):
    status: str
    database: str = "ok"


class AcceptedResponse(BaseModel):
    status: str = "accepted"


class ResumeUploadRequest(BaseModel):
    file_name: str
    file_content: str


class MatchRequest(BaseModel):
    resume_id: int
    job_id: int


class BatchMatchRequest(BaseModel):
    resume_id: int
    job_ids: list[int]


class MatchResult(BaseModel):
    job_id: int
    grade: str
    reason: str
