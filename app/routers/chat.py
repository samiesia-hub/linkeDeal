from typing import List, Dict, Any
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from supabase import Client
from app.database import get_supabase
from app.routers.auth import get_current_user, get_current_investor
from app.models import User, ChatRoom, ChatMessage, ChatMessageCreate, StartupProfile, InvestorProfile

router = APIRouter(prefix="/chats", tags=["Chat & Direct Messaging"])

@router.post("/initiate/{startup_id}", response_model=ChatRoom, status_code=status.HTTP_201_CREATED)
def initiate_chat_room(
    startup_id: UUID,
    current_investor: User = Depends(get_current_investor),
    supabase: Client = Depends(get_supabase)
):
    """
    Initiates a new chat room between the logged-in investor and a startup (Investor Only).
    Only investors can start a conversation.
    """
    # Verify the startup user exists and actually holds the startup role
    startup_response = supabase.table("users").select("*").eq("id", str(startup_id)).execute()
    if not startup_response.data or startup_response.data[0]["role"] != "startup":
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Startup user not found or user role is not 'startup'."
        )

    # Check if a chat room already exists between these two parties
    room_response = supabase.table("chatrooms").select("*").eq("investor_id", str(current_investor.id)).eq("startup_id", str(startup_id)).execute()

    if room_response.data and len(room_response.data) > 0:
        # Idempotent return of the pre-existing chat room
        return ChatRoom(**room_response.data[0])

    # Construct and commit the new chat room
    new_room_data = {
        "investor_id": str(current_investor.id),
        "startup_id": str(startup_id)
    }
    insert_response = supabase.table("chatrooms").insert(new_room_data).execute()
    if not insert_response.data:
        raise HTTPException(status_code=500, detail="Failed to create chat room.")
    
    return ChatRoom(**insert_response.data[0])

@router.get("", response_model=List[Dict[str, Any]])
def get_my_chat_rooms(
    current_user: User = Depends(get_current_user),
    supabase: Client = Depends(get_supabase)
):
    """
    Retrieves all active chat rooms for the logged-in user.
    Enriches the output with opponent details (company name for startups, investor name for investors).
    """
    # Use OR logic for the Supabase REST API
    statement = f"investor_id.eq.{current_user.id},startup_id.eq.{current_user.id}"
    response = supabase.table("chatrooms").select("*").or_(statement).execute()
    rooms = response.data if response.data else []
    
    enriched_rooms = []
    for room in rooms:
        opponent_details = {}
        if current_user.role == "investor":
            # Opponent is the startup
            startup_prof_resp = supabase.table("startups").select("*").eq("user_id", room["startup_id"]).execute()
            opponent_user_resp = supabase.table("users").select("email").eq("id", room["startup_id"]).execute()
            
            startup_prof = startup_prof_resp.data[0] if startup_prof_resp.data else None
            opponent_user = opponent_user_resp.data[0] if opponent_user_resp.data else None
            
            opponent_details = {
                "opponent_id": room["startup_id"],
                "opponent_email": opponent_user["email"] if opponent_user else "unknown@startup.com",
                "display_name": startup_prof["startup_name"] if startup_prof else "Startup",
                "theme": startup_prof["sector"] if startup_prof else None,
                "merit_score": startup_prof["merit_score"] if startup_prof else "Not Classified"
            }
        else:
            # Opponent is the investor
            investor_prof_resp = supabase.table("investors").select("*").eq("user_id", room["investor_id"]).execute()
            opponent_user_resp = supabase.table("users").select("email").eq("id", room["investor_id"]).execute()
            
            investor_prof = investor_prof_resp.data[0] if investor_prof_resp.data else None
            opponent_user = opponent_user_resp.data[0] if opponent_user_resp.data else None
            
            opponent_details = {
                "opponent_id": room["investor_id"],
                "opponent_email": opponent_user["email"] if opponent_user else "unknown@investor.com",
                "display_name": investor_prof["investor_name"] if investor_prof else "Investor",
                "budget_range": investor_prof["investment_budget"] if investor_prof else None
            }

        # Fetch last message in the room
        last_msg_resp = supabase.table("chatmessages").select("*").eq("room_id", room["id"]).order("created_at", desc=True).limit(1).execute()
        last_msg = last_msg_resp.data[0] if last_msg_resp.data else None

        enriched_rooms.append({
            "room_id": room["id"],
            "created_at": room["created_at"],
            "opponent": opponent_details,
            "last_message": {
                "content": last_msg["content"],
                "sender_id": last_msg["sender_id"],
                "created_at": last_msg["created_at"]
            } if last_msg else None
        })

    return enriched_rooms

@router.post("/{room_id}/messages", response_model=ChatMessage, status_code=status.HTTP_201_CREATED)
def send_message(
    room_id: UUID,
    message_in: ChatMessageCreate,
    current_user: User = Depends(get_current_user),
    supabase: Client = Depends(get_supabase)
):
    """
    Sends a message in a specific chat room.
    Ensures that the sender is a legitimate participant (investor or startup) of the room.
    """
    room_resp = supabase.table("chatrooms").select("*").eq("id", str(room_id)).execute()
    if not room_resp.data or len(room_resp.data) == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat room not found."
        )
    room = room_resp.data[0]

    # Validate that current user belongs to the chat room
    if str(current_user.id) not in [room["investor_id"], room["startup_id"]]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to send messages in this chat room."
        )

    # Construct and save the message
    msg_data = {
        "room_id": str(room_id),
        "sender_id": str(current_user.id),
        "content": message_in.content
    }
    insert_resp = supabase.table("chatmessages").insert(msg_data).execute()
    if not insert_resp.data:
        raise HTTPException(status_code=500, detail="Failed to send message.")
    
    return ChatMessage(**insert_resp.data[0])

@router.get("/{room_id}/messages", response_model=List[ChatMessage])
def get_chat_messages(
    room_id: UUID,
    current_user: User = Depends(get_current_user),
    supabase: Client = Depends(get_supabase)
):
    """
    Retrieves all messages in a specific chat room ordered chronologically.
    Validates that the requester is an authorized participant of the room.
    """
    room_resp = supabase.table("chatrooms").select("*").eq("id", str(room_id)).execute()
    if not room_resp.data or len(room_resp.data) == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Chat room not found."
        )
    room = room_resp.data[0]

    # Validate authorization
    if str(current_user.id) not in [room["investor_id"], room["startup_id"]]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to view messages in this chat room."
        )

    messages_resp = supabase.table("chatmessages").select("*").eq("room_id", str(room_id)).order("created_at").execute()
    
    results = []
    for m in (messages_resp.data if messages_resp.data else []):
        results.append(ChatMessage(**m))
    return results
