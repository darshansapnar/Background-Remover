-- SQL Schema for BGremover SaaS (Supabase PostgreSQL 17 compatible)

-- 1. Helper function to extract Clerk User ID from JWT claims
-- This allows Row Level Security (RLS) to work with Clerk JWT authentication
CREATE OR REPLACE FUNCTION public.requesting_user_id()
RETURNS TEXT AS $$
    SELECT NULLIF(current_setting('request.jwt.claims', true)::json->>'sub', '')::TEXT;
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- 2. Users Table (cloned/synced from Clerk via webhooks)
CREATE TABLE IF NOT EXISTS public.users (
    id TEXT PRIMARY KEY, -- matches Clerk user id (e.g. user_2P...)
    email TEXT NOT NULL UNIQUE,
    name TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Credits Table
CREATE TABLE IF NOT EXISTS public.credits (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id TEXT REFERENCES public.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
    balance INTEGER DEFAULT 5 NOT NULL, -- 5 free credits on sign up
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Credit Transactions Table (Ledger)
CREATE TABLE IF NOT EXISTS public.credit_transactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id TEXT REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    amount INTEGER NOT NULL, -- e.g., -1, +10, etc.
    type TEXT NOT NULL CHECK (type IN ('SIGNUP_BONUS', 'USAGE', 'PURCHASE', 'REFUND')),
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Background Removal Jobs Table
CREATE TABLE IF NOT EXISTS public.jobs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id TEXT REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    status TEXT DEFAULT 'PENDING'::text NOT NULL CHECK (status IN ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED')),
    original_image_url TEXT NOT NULL,
    processed_image_url TEXT,
    error_details TEXT,
    duration_ms INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- 6. Subscriptions Table (Razorpay Billing)
CREATE TABLE IF NOT EXISTS public.subscriptions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id TEXT REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    razorpay_subscription_id TEXT UNIQUE,
    razorpay_plan_id TEXT,
    status TEXT NOT NULL,
    current_period_start TIMESTAMP WITH TIME ZONE,
    current_period_end TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- Create Policies (Using public.requesting_user_id() to match the authenticated Clerk user)

-- Policies for Users table
CREATE POLICY "Users can view own profile" ON public.users 
    FOR SELECT USING (public.requesting_user_id() = id);

CREATE POLICY "Users can update own profile" ON public.users 
    FOR UPDATE USING (public.requesting_user_id() = id);

-- Policies for Credits table
CREATE POLICY "Users can view own credits" ON public.credits 
    FOR SELECT USING (public.requesting_user_id() = user_id);

-- Policies for Credit Transactions table
CREATE POLICY "Users can view own transactions" ON public.credit_transactions 
    FOR SELECT USING (public.requesting_user_id() = user_id);

-- Policies for Jobs table
CREATE POLICY "Users can view own jobs" ON public.jobs 
    FOR SELECT USING (public.requesting_user_id() = user_id);

CREATE POLICY "Users can insert own jobs" ON public.jobs 
    FOR INSERT WITH CHECK (public.requesting_user_id() = user_id);

CREATE POLICY "Users can update own jobs" ON public.jobs 
    FOR UPDATE USING (public.requesting_user_id() = user_id);

-- Policies for Subscriptions table
CREATE POLICY "Users can view own subscription" ON public.subscriptions 
    FOR SELECT USING (public.requesting_user_id() = user_id);
