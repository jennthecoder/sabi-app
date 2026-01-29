-- Add pay frequency fields to budgets table
-- This migration adds support for tracking how often users get paid
-- and their take-home amount per paycheck

ALTER TABLE public.budgets
ADD COLUMN IF NOT EXISTS pay_frequency TEXT
  CHECK (pay_frequency IN ('WEEKLY', 'BIWEEKLY', 'SEMIMONTHLY', 'MONTHLY')),
ADD COLUMN IF NOT EXISTS paycheck_amount NUMERIC,
ADD COLUMN IF NOT EXISTS income_manually_overridden BOOLEAN DEFAULT false;

-- Add comments for documentation
COMMENT ON COLUMN public.budgets.pay_frequency IS 'How often user gets paid: WEEKLY, BIWEEKLY, SEMIMONTHLY, or MONTHLY';
COMMENT ON COLUMN public.budgets.paycheck_amount IS 'Take-home amount per paycheck (after tax)';
COMMENT ON COLUMN public.budgets.income_manually_overridden IS 'True if user manually edited the calculated monthly income';
