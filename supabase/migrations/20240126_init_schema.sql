-- Create custom types
CREATE TYPE nudge_type AS ENUM ('75_percent', '90_percent', '100_percent', 'over_limit', 'nightly_lock');

-- 1. Users Table (Extensions of auth.users)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Budgets Table
CREATE TABLE public.budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  monthly_income NUMERIC,
  savings_target NUMERIC,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Categories Table
CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  monthly_limit NUMERIC NOT NULL DEFAULT 0,
  spent NUMERIC NOT NULL DEFAULT 0,
  paused BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now() -- Good practice to have
);

-- 4. Transactions Table
CREATE TABLE public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  plaid_transaction_id TEXT UNIQUE, -- Made unique as likely intended
  amount NUMERIC NOT NULL,
  merchant TEXT,
  category TEXT, -- Storing as text as requested, could be FK to categories later if needed
  date DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Nudges Table
CREATE TABLE public.nudges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  category TEXT,
  type nudge_type NOT NULL,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nudges ENABLE ROW LEVEL SECURITY;

-- Create RLS Policies

-- Users: Users can only see their own profile
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Budgets: Users can perform all actions on their own budgets
CREATE POLICY "Users can crud own budgets" ON public.budgets
  FOR ALL USING (auth.uid() = user_id);

-- Categories: Users can perform all actions on their own categories
CREATE POLICY "Users can crud own categories" ON public.categories
  FOR ALL USING (auth.uid() = user_id);

-- Transactions: Users can perform all actions on their own transactions
CREATE POLICY "Users can crud own transactions" ON public.transactions
  FOR ALL USING (auth.uid() = user_id);

-- Nudges: Users can perform all actions on their own nudges
CREATE POLICY "Users can crud own nudges" ON public.nudges
  FOR ALL USING (auth.uid() = user_id);

-- Trigger to automatically create a public.users entry when a new user signs up in auth.users
-- This is a common pattern in Supabase
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

-- trigger the function every time a user is created
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
