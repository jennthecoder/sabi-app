-- Update budgets table for comprehensive onboarding data

-- Note: We are altering the existing 'budgets' table.

-- 1. Add new columns
ALTER TABLE public.budgets
ADD COLUMN IF NOT EXISTS household_size TEXT, -- 'JUST_ME', 'TWO_PEOPLE', 'FAMILY_3_PLUS'
ADD COLUMN IF NOT EXISTS fixed_expenses_total NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS fixed_expenses_detail JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS net_income NUMERIC DEFAULT 0, -- Distinguish from existing monthly_income if needed
ADD COLUMN IF NOT EXISTS savings_goal TEXT DEFAULT 'GENERAL',
ADD COLUMN IF NOT EXISTS savings_style TEXT DEFAULT 'LIGHT',
ADD COLUMN IF NOT EXISTS savings_monthly_target NUMERIC DEFAULT 0;

-- 2. Add validations (Optional but good for data integrity)
ALTER TABLE public.budgets
ADD CONSTRAINT check_household_size 
CHECK (household_size IN ('JUST_ME', 'TWO_PEOPLE', 'FAMILY_3_PLUS'));

ALTER TABLE public.budgets
ADD CONSTRAINT check_savings_style 
CHECK (savings_style IN ('LIGHT', 'MEDIUM', 'AGGRESSIVE'));
