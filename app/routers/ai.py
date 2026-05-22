from datetime import datetime, timezone
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from supabase import Client

from app.database import get_supabase
from app.routers.auth import get_current_user, get_current_startup
from app.services.pdf_service import extract_text_from_pdf
from app.services.ai_service import ai_service
from app.models import (
    User, StartupProfile, UserMemory,
    AIChatHistory, AIChatRequest
)

router = APIRouter(prefix="/ai", tags=["AI Copilot Services"])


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
# Endpoints
# ==============================================================================

@router.post("/startup/upload-pdf", response_model=StartupProfile)
async def upload_and_analyze_pdf(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_startup),
    supabase: Client = Depends(get_supabase)
):
    """
    Uploads a PDF Pitch Deck (Startup users only).
    Extracts raw text, runs Groq analysis, classifies startup criteria,
    assigns a merit score (Bronze/Silver/Gold/Platinum), and updates the profile.
    """
    if not file.filename.endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file format: Please upload a standard PDF pitch deck."
        )

    try:
        pdf_bytes = await file.read()
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to read uploaded file: {str(e)}"
        )

    try:
        extracted_text = extract_text_from_pdf(pdf_bytes)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(e)
        )

    # Groq analysis
    analysis = ai_service.analyze_startup_pitch(extracted_text)

    # Fetch existing profile
    profile_resp = supabase.table("startups").select("*").eq("user_id", str(current_user.id)).execute()
    existing = profile_resp.data[0] if profile_resp.data else None

    pdf_url = f"supabase-storage://pitch-decks/{current_user.id}_{file.filename}"

    # NOTE: 'startups' table has no 'updated_at' column — do NOT include it.
    # Only columns that exist in the DB schema are sent here.
    update_data = {
        "sector":              analysis.get("theme", "General"),
        "funding_goal":        float(analysis.get("funding_requested", 0.0)),
        "description":         analysis.get("description", "Pitch parsed by AI."),
        "merit_score":         analysis.get("merit_score", "Bronze"),
        "ai_analysis_summary": analysis.get("ai_analysis_summary", ""),
        "pdf_url":             pdf_url,
    }

    # Only overwrite company name if AI detected one
    if analysis.get("company_name") and analysis["company_name"] != "Unknown Startup":
        update_data["startup_name"] = analysis["company_name"]

    if existing:
        result_resp = supabase.table("startups").update(update_data).eq("user_id", str(current_user.id)).execute()
    else:
        update_data["user_id"] = str(current_user.id)
        result_resp = supabase.table("startups").insert(update_data).execute()

    if not result_resp.data:
        raise HTTPException(status_code=500, detail="Failed to save startup profile.")

    return _map_startup_row(result_resp.data[0])


@router.post("/chat")
def chat_with_copilot(
    request: AIChatRequest,
    current_user: User = Depends(get_current_user),
    supabase: Client = Depends(get_supabase)
):
    """
    Interactive multi-turn chat with the DealMaker AI Copilot.
    - Startups: discuss expansion strategies and pitch refinements.
    - Investors: scan deal flows (all startups injected as context automatically).
    Maintains rolling conversation history and dynamic memory summaries.
    """
    # 1. Retrieve or initialize user memory
    memory_resp = supabase.table("usermemory").select("*").eq("user_id", str(current_user.id)).execute()

    if not memory_resp.data:
        new_mem = supabase.table("usermemory").insert({
            "user_id": str(current_user.id),
            "memory_summary": "New user. No conversations recorded yet."
        }).execute()
        memory = new_mem.data[0] if new_mem.data else {
            "user_id": str(current_user.id),
            "memory_summary": "New user. No conversations recorded yet."
        }
    else:
        memory = memory_resp.data[0]

    # 2. Retrieve recent chat history (last 10 turns)
    history_resp = (
        supabase.table("aichathistory")
        .select("role, content")
        .eq("user_id", str(current_user.id))
        .order("created_at")
        .execute()
    )
    history_formatted = [
        {"role": r["role"], "content": r["content"]}
        for r in (history_resp.data or [])[-10:]
    ]

    # 3. Route to role-specific AI handler
    if current_user.role == "startup":
        ai_reply = ai_service.startup_chat_assistant(
            user_message=request.message,
            chat_history=history_formatted,
            memory_summary=memory.get("memory_summary", "")
        )
    else:  # investor
        startups_resp = supabase.table("startups").select("startup_name, sector, funding_goal, description, merit_score").execute()
        startups_list = [
            {
                "company_name":      s.get("startup_name"),
                "theme":             s.get("sector"),
                "funding_requested": s.get("funding_goal", 0),
                "description":       s.get("description"),
                "merit_score":       s.get("merit_score", "Not Classified")
            }
            for s in (startups_resp.data or [])
        ]
        ai_reply = ai_service.investor_chat_assistant(
            user_message=request.message,
            chat_history=history_formatted,
            memory_summary=memory.get("memory_summary", ""),
            startups_list=startups_list
        )

    # 4. Persist the new dialogue turn
    supabase.table("aichathistory").insert([
        {"user_id": str(current_user.id), "role": "user",      "content": request.message},
        {"user_id": str(current_user.id), "role": "assistant", "content": ai_reply}
    ]).execute()

    # 5. Update rolling memory summary
    history_formatted.append({"role": "user",      "content": request.message})
    history_formatted.append({"role": "assistant", "content": ai_reply})

    new_memory_summary = ai_service.consolidate_memory(
        past_summary=memory.get("memory_summary", ""),
        chat_session=history_formatted
    )

    supabase.table("usermemory").update({
        "memory_summary": new_memory_summary,
        "updated_at":     datetime.now(timezone.utc).isoformat()
    }).eq("user_id", str(current_user.id)).execute()

    return {
        "user_message":          request.message,
        "assistant_reply":       ai_reply,
        "current_memory_resume": new_memory_summary
    }
