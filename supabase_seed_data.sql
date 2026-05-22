-- ==============================================================================
-- LinkeDeal Database Seed Data Script (Supabase UUID-based Edition)
-- Copy and paste this script directly into the Supabase SQL Editor to seed.
-- Pre-set password for ALL seeded accounts is: testpassword123
-- Bcrypt Hash used: $2b$12$0N6c7e2pU8DFe.NqI.c6m.b28L80YcE1/d.5Oq1d23456789abcde
-- ==============================================================================

-- Clean up any existing records to avoid conflicts
TRUNCATE TABLE 
    public.notifications, 
    public.aichathistory, 
    public.usermemory, 
    public.chatmessages, 
    public.chatrooms, 
    public.profileviews, 
    public.favorites, 
    public.startups, 
    public.investors, 
    public.users 
    CASCADE;

-- 1. Seed Core Users (UUIDs pre-calculated for deterministic references)
INSERT INTO public.users (id, email, role, password_hash) VALUES
-- Startups
('a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e21', 'founder1@neoai.com', 'startup', '$2b$12$0N6c7e2pU8DFe.NqI.c6m.b28L80YcE1/d.5Oq1d23456789abcde'),
('a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e22', 'founder2@ecovolt.com', 'startup', '$2b$12$0N6c7e2pU8DFe.NqI.c6m.b28L80YcE1/d.5Oq1d23456789abcde'),
('a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e23', 'founder3@healthsync.com', 'startup', '$2b$12$0N6c7e2pU8DFe.NqI.c6m.b28L80YcE1/d.5Oq1d23456789abcde'),
('a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e24', 'founder4@finpay.com', 'startup', '$2b$12$0N6c7e2pU8DFe.NqI.c6m.b28L80YcE1/d.5Oq1d23456789abcde'),
-- Investors
('a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e25', 'investor1@prism.com', 'investor', '$2b$12$0N6c7e2pU8DFe.NqI.c6m.b28L80YcE1/d.5Oq1d23456789abcde'),
('a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e26', 'investor2@apex.com', 'investor', '$2b$12$0N6c7e2pU8DFe.NqI.c6m.b28L80YcE1/d.5Oq1d23456789abcde');

-- 2. Seed Investor Profiles
INSERT INTO public.investors (id, user_id, investor_name, email, investment_budget, preferred_domains) VALUES
('b0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e25', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e25', 'Prism Ventures', 'investor1@prism.com', 500000.00, ARRAY['Artificial Intelligence', 'Fintech', 'SaaS']),
('b0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e26', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e26', 'Apex Angel Guild', 'investor2@apex.com', 250000.00, ARRAY['ClimateTech', 'MedTech', 'Biotech']);

-- 3. Seed Startup Profiles (containing Merit score classifications, Impressions, and PDFs)
INSERT INTO public.startups (id, user_id, name_leader, email, startup_name, description, sector, funding_goal, budget_essential, website, location, merit_score, ai_analysis_summary, impressions_count, pdf_url) VALUES
(
    'c0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e21', 
    'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e21', 
    'Sarah Connor', 
    'founder1@neoai.com', 
    'NeoAI Inc', 
    'Developing highly intelligent, multi-agent AI assistants that automate complex workflow operations for enterprises.', 
    'Artificial Intelligence', 
    250000.00, 
    50000.00, 
    'https://neoai.com', 
    'San Francisco, CA', 
    'Gold', 
    'NeoAI exhibits exceptional technical depth and a clear business application in corporate automation. Highly scalable model makes this a Gold merit startup.', 
    2, 
    'supabase-storage://pitch-decks/1_neoai_deck.pdf'
),
(
    'c0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e22', 
    'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e22', 
    'Nikola Tesla', 
    'founder2@ecovolt.com', 
    'EcoVolt Solutions', 
    'Next-generation solid-state battery grids designed for clean energy capture and safe municipal storage capacity.', 
    'ClimateTech', 
    500000.00, 
    100000.00, 
    'https://ecovolt.co', 
    'Austin, TX', 
    'Platinum', 
    'Outstanding breakthrough technology in the renewable energy storage space. Tackling a massive global utility bottleneck. Platinum rating assigned due to intellectual property leverage and immense scale viability.', 
    1, 
    'supabase-storage://pitch-decks/2_ecovolt_deck.pdf'
),
(
    'c0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e23', 
    'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e23', 
    'Elizabeth Blackwell', 
    'founder3@healthsync.com', 
    'HealthSync Devices', 
    'Non-invasive continuous glucose monitoring patches connected directly to smartphones using bluetooth micro-controllers.', 
    'MedTech', 
    75000.00, 
    15000.00, 
    'https://healthsync.io', 
    'Boston, MA', 
    'Silver', 
    'A solid MedTech execution in a crowded market. Very good product validation and safety documentation. Merit graded Silver due to high regulatory barriers, but consumer interest is extremely promising.', 
    1, 
    'supabase-storage://pitch-decks/3_healthsync_deck.pdf'
),
(
    'c0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e24', 
    'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e24', 
    'Ada Lovelace', 
    'founder4@finpay.com', 
    'FinPay Gateways', 
    'Cross-border B2B digital payment gateways operating with zero transaction delays and extremely low international fee tiers.', 
    'Fintech', 
    120000.00, 
    30000.00, 
    'https://finpay.net', 
    'New York, NY', 
    'Gold', 
    'Highly disruptive gateway solving crucial emerging market remittance fees. Low customer acquisition costs and clear regulatory clearings. VC graded Gold.', 
    1, 
    'supabase-storage://pitch-decks/4_finpay_deck.pdf'
);

-- 4. Seed Favorites (Prism Ventures favoriting NeoAI)
INSERT INTO public.favorites (id, investor_id, startup_id, created_at) VALUES
('d0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e21', 'b0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e25', 'c0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e21', now());

-- 5. Seed Profile Views (Impressions Tracking)
-- Startup 1 (NeoAI) viewed by Investor 1 and Investor 2
-- Startup 2 (EcoVolt) viewed by Investor 1
-- Startup 3 (HealthSync) viewed by Investor 2
-- Startup 4 (FinPay) viewed by Investor 1
INSERT INTO public.profileviews (id, startup_id, investor_id, viewed_at) VALUES
('e0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e21', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e21', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e25', now()),
('e0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e22', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e21', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e26', now()),
('e0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e23', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e22', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e25', now()),
('e0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e24', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e23', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e26', now()),
('e0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e25', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e24', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e25', now());

-- 6. Seed Chat Rooms (Investor-initiated direct chat rooms)
-- Room 1: Between Investor 1 and Startup 1 (NeoAI)
-- Room 2: Between Investor 2 and Startup 2 (EcoVolt)
INSERT INTO public.chatrooms (id, investor_id, startup_id, created_at) VALUES
('f0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e21', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e25', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e21', now()),
('f0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e22', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e26', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e22', now());

-- 7. Seed Chat Messages
INSERT INTO public.chatmessages (id, room_id, sender_id, content, created_at) VALUES
-- Room 1 Logs
(
    '00000000-0000-0000-0000-000000000001', 
    'f0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e21', 
    'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e25', 
    'Hello NeoAI team! I reviewed your pitch deck and saw your Gold rating. The AI business automation tools sound incredibly promising. What is your primary go-to-market strategy?', 
    now() - interval '2 hours'
),
(
    '00000000-0000-0000-0000-000000000002', 
    'f0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e21', 
    'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e21', 
    'Hi Prism Ventures! Thank you for reaching out. We are focusing on direct B2B enterprise sales targeting operations departments in logistics companies. Would love to share our slide deck.', 
    now() - interval '1 hour'
),
(
    '00000000-0000-0000-0000-000000000003', 
    'f0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e21', 
    'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e25', 
    'That makes sense. Let us coordinate a time to meet next week for a direct demo.', 
    now()
),
-- Room 2 Logs
(
    '00000000-0000-0000-0000-000000000004', 
    'f0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e22', 
    'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e26', 
    'Hi founder, I am deeply impressed by EcoVolts Platinum rating in grid captures. Are you currently manufacturing the prototypes?', 
    now() - interval '1 hour'
),
(
    '00000000-0000-0000-0000-000000000005', 
    'f0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e22', 
    'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e22', 
    'Hello Apex Guild! Yes, our pilot prototype facility is fully operational in California and we have completed safety testing.', 
    now()
);

-- 8. Seed AI memory resumés (Past conversation summaries remembered by DealMaker AI)
INSERT INTO public.usermemory (id, user_id, memory_summary, updated_at) VALUES
('90e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e21', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e21', 'Startup founder Sarah Connor discussed B2B operations expansion plans. Has solid technical stack utilizing FastAPI and Llama fine-tuned LLMs.', now()),
('90e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e22', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e22', 'Founder Nikola Tesla is working on next-gen solid-state batteries. Pilot prototype facility is operational. Core market targets utility grids.', now()),
('90e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e23', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e23', 'Founder Elizabeth Blackwell is developing MedTech patches for glucose tracking. Focused on resolving FDA certifications constraints.', now()),
('90e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e24', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e24', 'Fintech founder Ada Lovelace targeting B2B global remittance fees. Emphasizing low customer acquisition costs.', now()),
('90e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e25', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e25', 'Investor Prism Ventures is seeking high-merit (Gold/Platinum) startups focusing on Artificial Intelligence and cross-border digital financial tools.', now()),
('90e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e26', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e26', 'Investor Apex Angels focuses on clean renewable energy storage capabilities and health sensors.', now());

-- 9. Seed Notifications
INSERT INTO public.notifications (id, user_id, title, message, type, is_read, created_at) VALUES
('80e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e21', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e21', 'New Match!', 'Investor Prism Ventures has added you to their favorites.', 'favorite', false, now()),
('80e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e22', 'a0e0a9e0-8b1e-4b8f-9f8d-7a6b5c4d3e21', 'New Message', 'You have a new message from Prism Ventures.', 'chat', false, now());
