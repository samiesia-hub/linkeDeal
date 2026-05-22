from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from supabase import Client
from uuid import UUID
from app.database import get_supabase
from app.routers.auth import get_current_user, get_current_startup, get_current_investor
from app.models import User, StartupProfile, InvestorProfile, ProfileView

router = APIRouter(prefix="/startups", tags=["Startups & Feed"])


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
# IMPORTANT: /dashboard/stats must be defined BEFORE /{id}
# Otherwise FastAPI tries to parse "dashboard" as a UUID and returns 422.
# ==============================================================================

@router.get("/dashboard/stats")
def get_startup_dashboard_stats(
    current_user: User = Depends(get_current_startup),
    supabase: Client = Depends(get_supabase)
):
    """
    Startup-only analytics dashboard.
    Returns total profile impressions and the list of investors who visited.
    """
    startup_response = supabase.table("startups").select("*").eq("user_id", str(current_user.id)).execute()

    if not startup_response.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Startup profile not found."
        )
    startup_data = startup_response.data[0]

    # Retrieve all unique views for this startup (keyed on user_id, not profile id)
    views_resp = supabase.table("profileviews").select("*").eq("startup_id", str(current_user.id)).execute()
    views = views_resp.data if views_resp.data else []

    investor_details = []
    for view in views:
        inv_profile_resp = supabase.table("investors").select("*").eq("user_id", view["investor_id"]).execute()
        inv_profile = inv_profile_resp.data[0] if inv_profile_resp.data else None

        inv_user_resp = supabase.table("users").select("email").eq("id", view["investor_id"]).execute()
        inv_user = inv_user_resp.data[0] if inv_user_resp.data else None

        if inv_profile and inv_user:
            domains: list = inv_profile.get("preferred_domains") or []
            investor_details.append({
                "investor_name": inv_profile.get("investor_name"),
                "email": inv_user.get("email"),
                "investment_focus": ", ".join(domains) if domains else None,
                "investment_budget": inv_profile.get("investment_budget"),
                "viewed_at": view.get("viewed_at")
            })

    return {
        "company_name": startup_data.get("startup_name"),
        "total_impressions": startup_data.get("impressions_count", 0),
        "visitors_count": len(investor_details),
        "interested_investors": investor_details
    }


@router.get("", response_model=List[StartupProfile])
def get_startup_feed(
    theme: Optional[str] = None,
    min_funding: Optional[float] = None,
    max_funding: Optional[float] = None,
    merit_score: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    supabase: Client = Depends(get_supabase)
):
    """
    Returns the scroll feed of registered startups.
    Supports filters: theme (sector), funding range, and merit score.
    Results are sorted highest merit first (Platinum → Gold → Silver → Bronze → Unclassified).
    """
    query = supabase.table("startups").select("*")

    if theme:
        query = query.ilike("sector", f"%{theme}%")
    if min_funding is not None:
        query = query.gte("funding_goal", min_funding)
    if max_funding is not None:
        query = query.lte("funding_goal", max_funding)
    if merit_score:
        query = query.ilike("merit_score", merit_score.strip())

    response = query.execute()
    results = response.data if response.data else []

    mapped = [_map_startup_row(r) for r in results]

    merit_order = {"Platinum": 1, "Gold": 2, "Silver": 3, "Bronze": 4, "Not Classified": 5}
    mapped.sort(key=lambda x: merit_order.get(x.merit_score or "Not Classified", 99))

    return mapped


@router.get("/{startup_id}")
def get_startup_by_id(
    startup_id: UUID,
    current_user: User = Depends(get_current_user),
    supabase: Client = Depends(get_supabase)
):
    """
    Fetches a detailed startup profile by its profile ID.
    If viewed by an Investor, automatically tracks and increments unique impressions.
    """
    response = supabase.table("startups").select("*").eq("id", str(startup_id)).execute()
    if not response.data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Startup profile not found."
        )
    startup_data = response.data[0]

    # Track unique investor views
    if current_user.role == "investor":
        view_response = supabase.table("profileviews").select("id") \
            .eq("startup_id", startup_data["user_id"]) \
            .eq("investor_id", str(current_user.id)) \
            .execute()

        if not view_response.data:
            supabase.table("profileviews").insert({
                "startup_id": startup_data["user_id"],
                "investor_id": str(current_user.id)
            }).execute()

            new_count = startup_data.get("impressions_count", 0) + 1
            startup_data["impressions_count"] = new_count
            supabase.table("startups").update({"impressions_count": new_count}).eq("id", str(startup_id)).execute()

    # Fetch the owner's email
    user_resp = supabase.table("users").select("email").eq("id", startup_data["user_id"]).execute()
    email = user_resp.data[0]["email"] if user_resp.data else startup_data.get("email", "unknown@startup.com")

    domains: list = []
    return {
        "profile_id": startup_data["id"],
        "user_id": startup_data["user_id"],
        "email": email,
        "name_leader": startup_data.get("name_leader"),
        "company_name": startup_data.get("startup_name"),
        "theme": startup_data.get("sector"),
        "funding_requested": startup_data.get("funding_goal", 0),
        "budget_essential": startup_data.get("budget_essential", 0),
        "description": startup_data.get("description"),
        "website": startup_data.get("website"),
        "location": startup_data.get("location"),
        "merit_score": startup_data.get("merit_score", "Not Classified"),
        "ai_analysis_summary": startup_data.get("ai_analysis_summary"),
        "impressions_count": startup_data.get("impressions_count", 0),
        "pdf_url": startup_data.get("pdf_url"),
        "created_at": startup_data.get("created_at")
    }
