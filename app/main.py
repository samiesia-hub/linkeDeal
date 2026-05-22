from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse

from app.database import get_supabase
from app.routers import auth, profile, startup, chat, ai

# ==============================================================================
# OpenAPI Tag Metadata (controls grouping & descriptions in Swagger UI)
# ==============================================================================

tags_metadata = [
    {
        "name": "Authentication",
        "description": (
            "Register and login endpoints. "
            "Every protected endpoint requires the JWT token returned by `/auth/login` "
            "as an `Authorization: Bearer <token>` header."
        ),
    },
    {
        "name": "Profile Management",
        "description": (
            "Read and update the authenticated user's own profile. "
            "Startup profiles expose: `name_leader`, `company_name` (→ `startup_name`), "
            "`theme` (→ `sector`), `funding_requested` (→ `funding_goal`), `budget_essential`, "
            "`website`, `location`, `merit_score`, `ai_analysis_summary`, `impressions_count`. "
            "Investor profiles expose: `investor_name`, `investment_focus` (→ `preferred_domains[]`), "
            "`investment_budget`."
        ),
    },
    {
        "name": "Startups & Feed",
        "description": (
            "Discovery feed and analytics for startups. "
            "Results are automatically sorted by merit tier: Platinum → Gold → Silver → Bronze → Not Classified. "
            "Viewing a startup profile as an **investor** auto-logs a unique impression. "
            "**Important:** `GET /startups/dashboard/stats` must always be called before `GET /startups/{startup_id}` "
            "to avoid UUID parse conflicts — this is enforced at the router level."
        ),
    },
    {
        "name": "Chat & Direct Messaging",
        "description": (
            "Investor-initiated direct messaging system. "
            "**Only investors** may open a new chat room (`POST /chats/initiate/{startup_user_id}`). "
            "Once a room exists, both parties can send and receive messages freely. "
            "All endpoints validate that the caller is a legitimate participant of the room."
        ),
    },
    {
        "name": "AI Copilot Services",
        "description": (
            "Groq-powered AI features. "
            "`POST /ai/startup/upload-pdf` — Extracts text from a PDF pitch deck, classifies the startup, "
            "and assigns a merit score (Bronze / Silver / Gold / Platinum). "
            "`POST /ai/chat` — Stateful multi-turn assistant: Startups get pitch coaching; "
            "Investors get real-time deal-flow search against the live Supabase startup database. "
            "Rolling memory summaries are persisted in `usermemory` after every exchange."
        ),
    },
]

# ==============================================================================
# Lifespan (startup / shutdown events)
# ==============================================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Verifies Supabase connectivity on boot."""
    try:
        supabase = get_supabase()
        supabase.table("users").select("id").limit(1).execute()
        print("[INFO] ✅ Supabase connection verified successfully!")
    except Exception as e:
        print(f"[WARNING] ⚠️  Supabase connectivity check failed: {str(e)}")
        print("[WARNING] Please verify SUPABASE_URL and SUPABASE_KEY in your .env file.")
    yield

# ==============================================================================
# FastAPI Application
# ==============================================================================

app = FastAPI(
    title="LinkeDeal API",
    description=(
        "**LinkeDeal** is a LinkedIn-style matchmaking platform connecting **Investors** and **Startups**.\n\n"
        "Built with **FastAPI** + **Supabase PostgreSQL** + **Groq AI**.\n\n"
        "### How to authenticate\n"
        "1. Register at `POST /auth/register` with `role: \"startup\"` or `role: \"investor\"`.\n"
        "2. Login at `POST /auth/login` — copy the `access_token` from the response.\n"
        "3. Click **Authorize 🔒** above, paste `Bearer <token>`, and all protected endpoints unlock.\n\n"
        "### Key Features\n"
        "- 🤖 **AI Pitch Analyser** — upload a PDF and get a merit score (Bronze → Platinum) in seconds.\n"
        "- 📜 **Discovery Feed** — filter startups by theme, funding range, and merit tier.\n"
        "- 💬 **Investor-Initiated Chat** — secure DM rooms, only investors can open a channel.\n"
        "- 🧠 **Stateful AI Memory** — the copilot remembers your past conversations across sessions.\n"
    ),
    version="1.1.0",
    openapi_tags=tags_metadata,
    lifespan=lifespan,
)

# ==============================================================================
# CORS Middleware (permissive for hackathon — tighten allow_origins in production)
# ==============================================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==============================================================================
# Routes
# ==============================================================================

@app.get("/", include_in_schema=False)
def redirect_to_docs():
    """Redirects root to the interactive Swagger UI."""
    return RedirectResponse(url="/docs")

app.include_router(auth.router)
app.include_router(profile.router)
app.include_router(startup.router)
app.include_router(chat.router)
app.include_router(ai.router)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
