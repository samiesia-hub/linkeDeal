-- ==============================================================================
-- LinkeDeal Database Table Schema Setup Script (Supabase UUID-based Edition)
-- Copy and paste this script directly into the Supabase SQL Editor to initialize.
-- ==============================================================================

-- 0. Clean up ALL old tables (both integer serial-based and custom UUID-based tables)
-- This prevents column schema conflicts due to "CREATE TABLE IF NOT EXISTS" skipping pre-existing tables.
DROP TABLE IF EXISTS 
    public.notifications, 
    public.aichathistory, 
    public.usermemory, 
    public.chatmessages, 
    public.chatrooms, 
    public.profileviews, 
    public.favorites, 
    public.startups, 
    public.investors, 
    public.users,
    "chatmessage", 
    "chatroom", 
    "profileview", 
    "investorprofile", 
    "startupprofile", 
    "user",
    public.messages
    CASCADE;

-- 0.1 Enable UUID generation extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Create Core Users Table
-- A central table to manage credentials, roles, and unified authentication.
CREATE TABLE IF NOT EXISTS public.users (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    email text NOT NULL UNIQUE,
    password_hash text NOT NULL,
    role text NOT NULL CHECK (role IN ('startup', 'investor')),
    created_at timestamp without time zone DEFAULT now(),
    CONSTRAINT users_pkey PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);

-- 2. Create Investors Profiles Table
CREATE TABLE IF NOT EXISTS public.investors (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    user_id uuid NOT NULL UNIQUE,
    investor_name text NOT NULL,
    email text NOT NULL UNIQUE,
    investment_budget numeric NOT NULL DEFAULT 0,
    preferred_domains text[] DEFAULT '{}', -- FIXED: text[] array syntax
    role text DEFAULT 'investor',
    created_at timestamp without time zone DEFAULT now(),
    CONSTRAINT investors_pkey PRIMARY KEY (id),
    CONSTRAINT fk_investor_user FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_investors_user_id ON public.investors(user_id);

-- 3. Create Startups Profiles Table
CREATE TABLE IF NOT EXISTS public.startups (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    user_id uuid NOT NULL UNIQUE,
    name_leader text NOT NULL,
    email text NOT NULL,
    startup_name text NOT NULL,
    description text,
    sector text, -- equivalent to theme
    funding_goal numeric NOT NULL DEFAULT 0,
    budget_essential numeric NOT NULL DEFAULT 0,
    website text,
    location text,
    role text DEFAULT 'startup',
    created_at timestamp without time zone DEFAULT now(),
    -- FIXED & ADDED: Essential columns for LinkeDeal's AI merit rating & impressions count
    merit_score text DEFAULT 'Not Classified' CHECK (merit_score IN ('Bronze', 'Silver', 'Gold', 'Platinum', 'Not Classified')),
    ai_analysis_summary text,
    impressions_count integer DEFAULT 0,
    pdf_url text,
    CONSTRAINT startups_pkey PRIMARY KEY (id),
    CONSTRAINT fk_startup_user FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_startups_user_id ON public.startups(user_id);

-- 4. Create Favorites Table
CREATE TABLE IF NOT EXISTS public.favorites (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    investor_id uuid NOT NULL,
    startup_id uuid NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    CONSTRAINT favorites_pkey PRIMARY KEY (id),
    CONSTRAINT fk_favorite_investor FOREIGN KEY (investor_id) REFERENCES public.investors(id) ON DELETE CASCADE,
    CONSTRAINT fk_favorite_startup FOREIGN KEY (startup_id) REFERENCES public.startups(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_favorites_investor ON public.favorites(investor_id);
CREATE INDEX IF NOT EXISTS idx_favorites_startup ON public.favorites(startup_id);

-- 5. Create Profile Views (Impressions Tracking) Table
CREATE TABLE IF NOT EXISTS public.profileviews (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    startup_id uuid NOT NULL,
    investor_id uuid NOT NULL,
    viewed_at timestamp without time zone DEFAULT now(),
    CONSTRAINT profileviews_pkey PRIMARY KEY (id),
    CONSTRAINT fk_view_startup FOREIGN KEY (startup_id) REFERENCES public.users(id) ON DELETE CASCADE,
    CONSTRAINT fk_view_investor FOREIGN KEY (investor_id) REFERENCES public.users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_views_startup ON public.profileviews(startup_id);
CREATE INDEX IF NOT EXISTS idx_views_investor ON public.profileviews(investor_id);

-- 6. Create Chat Rooms Table
-- Enforces Room-based direct chat structures and makes validating investor-only initiation easy.
CREATE TABLE IF NOT EXISTS public.chatrooms (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    investor_id uuid NOT NULL,
    startup_id uuid NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    CONSTRAINT chatrooms_pkey PRIMARY KEY (id),
    CONSTRAINT fk_room_investor FOREIGN KEY (investor_id) REFERENCES public.users(id) ON DELETE CASCADE,
    CONSTRAINT fk_room_startup FOREIGN KEY (startup_id) REFERENCES public.users(id) ON DELETE CASCADE,
    CONSTRAINT unique_room UNIQUE (investor_id, startup_id)
);

CREATE INDEX IF NOT EXISTS idx_rooms_investor ON public.chatrooms(investor_id);
CREATE INDEX IF NOT EXISTS idx_rooms_startup ON public.chatrooms(startup_id);

-- 7. Create Chat Messages Table
CREATE TABLE IF NOT EXISTS public.chatmessages (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    room_id uuid NOT NULL,
    sender_id uuid NOT NULL,
    content text NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    CONSTRAINT chatmessages_pkey PRIMARY KEY (id),
    CONSTRAINT fk_msg_room FOREIGN KEY (room_id) REFERENCES public.chatrooms(id) ON DELETE CASCADE,
    CONSTRAINT fk_msg_sender FOREIGN KEY (sender_id) REFERENCES public.users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_msgs_room ON public.chatmessages(room_id);

-- 8. Create User Memory Table for AI Stateful Conversations
CREATE TABLE IF NOT EXISTS public.usermemory (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    user_id uuid NOT NULL UNIQUE,
    memory_summary text DEFAULT 'New user. No conversations recorded yet.',
    updated_at timestamp without time zone DEFAULT now(),
    CONSTRAINT usermemory_pkey PRIMARY KEY (id),
    CONSTRAINT fk_memory_user FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_memory_user ON public.usermemory(user_id);

-- 9. Create AI Chat History Table
CREATE TABLE IF NOT EXISTS public.aichathistory (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    user_id uuid NOT NULL,
    role text NOT NULL CHECK (role IN ('user', 'assistant')),
    content text NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    CONSTRAINT aichathistory_pkey PRIMARY KEY (id),
    CONSTRAINT fk_ai_history_user FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_ai_history_user ON public.aichathistory(user_id);

-- 10. Create Notifications Table
CREATE TABLE IF NOT EXISTS public.notifications (
    id uuid NOT NULL DEFAULT uuid_generate_v4(),
    user_id uuid NOT NULL,
    title text NOT NULL,
    message text NOT NULL,
    type text,
    is_read boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT now(),
    CONSTRAINT notifications_pkey PRIMARY KEY (id),
    CONSTRAINT fk_notification_user FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id);

-- ==============================================================================
-- 11. Disable Row Level Security (RLS) for Hackathon MVP
-- Supabase enforces RLS by default which blocks the anon key. 
-- Disabling it here allows the REST API to perform inserts/updates without complex policies.
-- ==============================================================================
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.investors DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.startups DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.profileviews DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.chatrooms DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.chatmessages DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.usermemory DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.aichathistory DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications DISABLE ROW LEVEL SECURITY;
