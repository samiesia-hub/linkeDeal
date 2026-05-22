from datetime import datetime
from typing import Optional, List
import uuid
from pydantic import BaseModel, Field

# ==============================================================================
# Core DB-mapped Models
# ==============================================================================

class UserBase(BaseModel):
    email: str
    role: str = Field(description="Must be 'startup' or 'investor'")

class User(UserBase):
    id: uuid.UUID = Field(default_factory=uuid.uuid4)
    password_hash: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

class StartupProfile(BaseModel):
    """
    Represents a startup profile row.
    Field names are kept API-friendly; routers handle the DB column name mapping.
      company_name     ←→ DB: startup_name
      theme            ←→ DB: sector
      funding_requested←→ DB: funding_goal
    """
    id: uuid.UUID = Field(default_factory=uuid.uuid4)
    user_id: uuid.UUID
    name_leader: Optional[str] = None
    email: Optional[str] = None
    company_name: Optional[str] = None
    theme: Optional[str] = Field(default=None, description="e.g. Fintech, AI, Healthtech")
    funding_requested: float = 0.0
    budget_essential: float = 0.0
    description: Optional[str] = None
    website: Optional[str] = None
    location: Optional[str] = None
    merit_score: Optional[str] = Field(
        default="Not Classified",
        description="Bronze, Silver, Gold, Platinum, Not Classified"
    )
    ai_analysis_summary: Optional[str] = None
    impressions_count: int = 0
    pdf_url: Optional[str] = None
    created_at: Optional[datetime] = None

class InvestorProfile(BaseModel):
    """
    Represents an investor profile row.
    Field names:
      investment_focus ←→ DB: preferred_domains (text[]) — returned as comma-joined string
      investment_budget←→ DB: investment_budget (numeric)
    """
    id: uuid.UUID = Field(default_factory=uuid.uuid4)
    user_id: uuid.UUID
    investor_name: Optional[str] = None
    email: Optional[str] = None
    investment_focus: Optional[str] = Field(
        default=None,
        description="Comma-separated domain themes, e.g. 'AI, Fintech'"
    )
    investment_budget: Optional[float] = Field(
        default=None,
        description="Max investment budget in USD"
    )
    created_at: Optional[datetime] = None

class ProfileView(BaseModel):
    id: uuid.UUID = Field(default_factory=uuid.uuid4)
    startup_id: uuid.UUID
    investor_id: uuid.UUID
    viewed_at: datetime = Field(default_factory=datetime.utcnow)

class ChatRoom(BaseModel):
    id: uuid.UUID = Field(default_factory=uuid.uuid4)
    investor_id: uuid.UUID
    startup_id: uuid.UUID
    created_at: datetime = Field(default_factory=datetime.utcnow)

class ChatMessage(BaseModel):
    id: uuid.UUID = Field(default_factory=uuid.uuid4)
    room_id: uuid.UUID
    sender_id: uuid.UUID
    content: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

class UserMemory(BaseModel):
    id: uuid.UUID = Field(default_factory=uuid.uuid4)
    user_id: uuid.UUID
    memory_summary: str = Field(
        default="New user. No conversations recorded yet.",
        description="AI-condensed summary of past conversations"
    )
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class AIChatHistory(BaseModel):
    id: uuid.UUID = Field(default_factory=uuid.uuid4)
    user_id: uuid.UUID
    role: str = Field(description="Must be 'user' or 'assistant'")
    content: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

# ==============================================================================
# Pydantic Schemas for Requests and Responses (Data Transfer Objects)
# ==============================================================================

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

class StartupProfileUpdate(BaseModel):
    """Editable fields for a startup's own profile (PUT /profile/startup)."""
    name_leader: Optional[str] = None
    company_name: Optional[str] = None          # → startup_name
    theme: Optional[str] = None                 # → sector
    funding_requested: Optional[float] = None   # → funding_goal
    budget_essential: Optional[float] = None
    description: Optional[str] = None
    website: Optional[str] = None
    location: Optional[str] = None

class InvestorProfileUpdate(BaseModel):
    """Editable fields for an investor's own profile (PUT /profile/investor)."""
    investor_name: Optional[str] = None
    email: Optional[str] = None
    investment_focus: Optional[str] = None      # comma-separated → preferred_domains[]
    investment_budget: Optional[float] = None   # → investment_budget (numeric USD)

class ChatMessageCreate(BaseModel):
    content: str

class AIChatRequest(BaseModel):
    message: str
