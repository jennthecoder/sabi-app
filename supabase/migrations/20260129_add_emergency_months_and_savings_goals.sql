-- Add emergency months + saved allocations to budgets
ALTER TABLE public.budgets
ADD COLUMN IF NOT EXISTS emergency_months INTEGER NOT NULL DEFAULT 4,
ADD COLUMN IF NOT EXISTS saved_allocations_json JSONB DEFAULT '[]'::jsonb;

-- Savings goals table
CREATE TABLE IF NOT EXISTS public.savings_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  name TEXT NOT NULL,
  allocation_percent NUMERIC NOT NULL DEFAULT 0,
  priority_order INTEGER NOT NULL DEFAULT 0,
  target_amount NUMERIC NOT NULL DEFAULT 0,
  current_amount NUMERIC NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, type)
);

-- RLS for savings_goals
ALTER TABLE public.savings_goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can crud own savings goals" ON public.savings_goals
  FOR ALL USING (auth.uid() = user_id);
