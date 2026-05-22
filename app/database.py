from supabase import create_client, Client
from app.config import settings

def get_supabase() -> Client:
    """Dependency generator for Supabase client in FastAPI routes."""
    url: str = settings.SUPABASE_URL
    key: str = settings.SUPABASE_KEY
    if not url or not key:
        raise ValueError("SUPABASE_URL and SUPABASE_KEY must be set in your .env file.")
    return create_client(url, key)

def init_db():
    """No-op for REST API since tables are managed in Supabase dashboard."""
    pass

