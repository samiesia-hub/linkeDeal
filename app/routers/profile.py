from fastapi import APIRouter, Depends, HTTPException, status
from supabase import Client
from app.database import get_supabase
from app.routers.auth import get_current_user, get_current_startup, get_current_investor
from app.models import (
    User, StartupProfile, InvestorProfile,
    StartupProfileUpdate, InvestorProfileUpdate
)

router = APIRouter(prefix="/profile", tags=["Profile Management"])


# ==============================================================================
# Helper: map a DB startups row → StartupProfile response model
# ==============================================================================

def _map_startup_row(row: dict) -> StartupProfile:
    return StartupProfile(
        id=row["id"],
        user_id=row["user_id"],
        name_leader=row.get("name_leader"),
        email=row.get("email"),
        company_name=row.get("startup_name"),
        theme=row.get("sector"),
        funding_requested=row.get("funding_goal", 0.0),
        budget_essential=row.get("budget_essential", 0.0),
        description=row.get("description"),
        website=row.get("website"),
        location=row.get("location"),
        merit_score=row.get("merit_score", "Not Classified"),
        ai_analysis_summary=row.get("ai_analysis_summary"),
        impressions_count=row.get("impressions_count", 0),
        pdf_url=row.get("pdf_url"),
        created_at=row.get("created_at"),
    )


# ==============================================================================
# Helper: map a DB investors row → InvestorProfile response model
# ==============================================================================

def _map_investor_row(row: dict) -> InvestorProfile:
    domains: list = row.get("preferred_domains") or []
    return InvestorProfile(
        id=row["id"],
        user_id=row["user_id"],
        investor_name=row.get("investor_name"),
        email=row.get("email"),
        investment_focus=", ".join(domains) if domains else None,
        investment_budget=row.get("investment_budget"),
        created_at=row.get("created_at"),
    )


# ==============================================================================
# Endpoints
# ==============================================================================

@router.get("/me")
def get_my_profile(
    current_user: User = Depends(get_current_user),
    supabase: Client = Depends(get_supabase)
):
    """
    Fetches the authenticated user's full profile.
    Automatically returns the correct sub-profile based on the user's role.
    """
    if current_user.role == "startup":
        response = supabase.table("startups").select("*").eq("user_id", str(current_user.id)).execute()
        profile = response.data[0] if response.data else None
    elif current_user.role == "investor":
        response = supabase.table("investors").select("*").eq("user_id", str(current_user.id)).execute()
        profile = response.data[0] if response.data else None
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User role not recognized."
        )

    return {
        "id": current_user.id,
        "email": current_user.email,
        "role": current_user.role,
        "created_at": current_user.created_at,
        "details": profile
    }


@router.put("/startup", response_model=StartupProfile)
def update_startup_profile(
    profile_data: StartupProfileUpdate,
    current_user: User = Depends(get_current_startup),
    supabase: Client = Depends(get_supabase)
):
    """
    Updates the Startup Profile settings (Startup users only).
    Accepts all editable fields; only provided fields are applied.
    """
    response = supabase.table("startups").select("*").eq("user_id", str(current_user.id)).execute()

    if not response.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Startup profile not found."
        )

    # Build a DB-column-mapped update dict from only the fields the caller supplied
    update_dict = profile_data.model_dump(exclude_unset=True)
    db_update: dict = {}

    # API field → DB column mappings
    field_map = {
        "name_leader":        "name_leader",
        "company_name":       "startup_name",
        "theme":              "sector",
        "funding_requested":  "funding_goal",
        "budget_essential":   "budget_essential",
        "description":        "description",
        "website":            "website",
        "location":           "location",
    }

    for api_field, db_col in field_map.items():
        if api_field in update_dict:
            db_update[db_col] = update_dict[api_field]

    if db_update:
        update_response = supabase.table("startups").update(db_update).eq("user_id", str(current_user.id)).execute()
        if not update_response.data:
            raise HTTPException(status_code=500, detail="Failed to update startup profile.")
        saved = update_response.data[0]
    else:
        saved = response.data[0]

    return _map_startup_row(saved)


@router.put("/investor", response_model=InvestorProfile)
def update_investor_profile(
    profile_data: InvestorProfileUpdate,
    current_user: User = Depends(get_current_investor),
    supabase: Client = Depends(get_supabase)
):
    """
    Updates the Investor Profile settings (Investor users only).
    investment_focus accepts a comma-separated string (e.g. "AI, Fintech") that is
    stored as a text[] array in Supabase.
    """
    response = supabase.table("investors").select("*").eq("user_id", str(current_user.id)).execute()

    if not response.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Investor profile not found."
        )

    update_dict = profile_data.model_dump(exclude_unset=True)
    db_update: dict = {}

    if "investor_name" in update_dict:
        db_update["investor_name"] = update_dict["investor_name"]

    if "email" in update_dict:
        db_update["email"] = update_dict["email"]

    if "investment_focus" in update_dict:
        focus_str = update_dict["investment_focus"]
        if focus_str:
            db_update["preferred_domains"] = [d.strip() for d in focus_str.split(",") if d.strip()]
        else:
            db_update["preferred_domains"] = []

    if "investment_budget" in update_dict:
        db_update["investment_budget"] = update_dict["investment_budget"]

    if db_update:
        update_response = supabase.table("investors").update(db_update).eq("user_id", str(current_user.id)).execute()
        if not update_response.data:
            raise HTTPException(status_code=500, detail="Failed to update investor profile.")
        saved = update_response.data[0]
    else:
        saved = response.data[0]

    return _map_investor_row(saved)
