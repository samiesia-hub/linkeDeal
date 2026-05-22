import jwt
import bcrypt
import uuid
from datetime import datetime, timedelta
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import APIKeyHeader
from supabase import Client

from app.config import settings
from app.database import get_supabase
from app.models import (
    User, UserBase, UserCreate, UserLogin, Token, TokenData, 
    StartupProfile, InvestorProfile, UserMemory
)

router = APIRouter(prefix="/auth", tags=["Authentication"])

# Define OAuth2-like Bearer Header extraction
token_header = APIKeyHeader(name="Authorization", auto_error=False)

# ==============================================================================
# Security Helpers (Bcrypt & JWT)
# ==============================================================================

def hash_password(password: str) -> str:
    """Hashes a raw password using bcrypt."""
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verifies a password against its bcrypt hash."""
    try:
        return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))
    except Exception:
        return False

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Generates a secure JWT access token."""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)

# ==============================================================================
# Current User Dependencies
# ==============================================================================

def get_current_user(
    token: Optional[str] = Depends(token_header),
    supabase: Client = Depends(get_supabase)
) -> User:
    """
    Dependency that decodes the JWT token from the Authorization header 
    and yields the authenticated User object.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    if not token:
        raise credentials_exception
        
    # Handle "Bearer <token>" header format if passed
    if token.startswith("Bearer "):
        token = token.replace("Bearer ", "", 1)
        
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
        email: str = payload.get("sub")
        role: str = payload.get("role")
        if email is None or role is None:
            raise credentials_exception
        token_data = TokenData(email=email, role=role)
    except jwt.PyJWTError:
        raise credentials_exception
        
    response = supabase.table("users").select("*").eq("email", token_data.email).execute()
    if not response.data or len(response.data) == 0:
        raise credentials_exception
        
    user_data = response.data[0]
    return User(**user_data)

def get_current_startup(user: User = Depends(get_current_user)) -> User:
    """Dependency that restricts an endpoint to Startup users only."""
    if user.role != "startup":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Forbidden: This action is only available to Startup profiles."
        )
    return user

def get_current_investor(user: User = Depends(get_current_user)) -> User:
    """Dependency that restricts an endpoint to Investor users only."""
    if user.role != "investor":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Forbidden: This action is only available to Investor profiles."
        )
    return user

# ==============================================================================
# Authentication Endpoints
# ==============================================================================

@router.post("/register", response_model=User, status_code=status.HTTP_201_CREATED)
def register_user(user_in: UserCreate, supabase: Client = Depends(get_supabase)):
    """
    Registers a new user (role must be 'startup' or 'investor').
    Automatically constructs empty related profiles and user context memory.
    """
    role_normalized = user_in.role.lower().strip()
    if role_normalized not in ["startup", "investor"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid role: Must be either 'startup' or 'investor'."
        )

    # Check for existing user
    response = supabase.table("users").select("email").eq("email", user_in.email).execute()
    if len(response.data) > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A user with this email is already registered."
        )

    # Create secure user entry
    new_user_data = {
        "id": str(uuid.uuid4()),
        "email": user_in.email,
        "role": role_normalized,
        "password_hash": hash_password(user_in.password),
        "created_at": datetime.utcnow().isoformat()
    }
    
    insert_response = supabase.table("users").insert(new_user_data).execute()
    if not insert_response.data:
        raise HTTPException(status_code=500, detail="Failed to create user.")
    
    db_user = insert_response.data[0]
    user_id = db_user["id"]

    # Automatically set up corresponding Profile & AI Memory space
    try:
        if role_normalized == "startup":
            supabase.table("startups").insert({
                "user_id": user_id, 
                "startup_name": "My Startup",
                "name_leader": "Leader Name",
                "email": user_in.email
            }).execute()
        else:
            supabase.table("investors").insert({
                "user_id": user_id, 
                "investor_name": "Angel Investor",
                "email": user_in.email
            }).execute()

        supabase.table("usermemory").insert({
            "user_id": user_id,
            "memory_summary": "New user. No conversations recorded yet."
        }).execute()
    except Exception as e:
        # Ignore partial creation errors for now to not block registration
        print(f"Error creating child profiles: {e}")
    
    return User(**db_user)

@router.post("/login", response_model=Token)
def login_user(credentials: UserLogin, supabase: Client = Depends(get_supabase)):
    """
    Authenticates user and issues a standard JWT access token.
    Provides the user's role in the payload to help the frontend navigate smoothly.
    """
    response = supabase.table("users").select("*").eq("email", credentials.email).execute()
    
    if not response.data or len(response.data) == 0:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    user_data = response.data[0]
    if not verify_password(credentials.password, user_data["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(
        data={"sub": user_data["email"], "role": user_data["role"]}
    )
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        role=user_data["role"]
    )

