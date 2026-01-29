import { supabase } from '../lib/supabase';

const ALLOWED_MONTHS = [4, 5, 6, 9, 12];

export async function getEmergencySettings(userId) {
    const [{ data: budget, error: budgetError }, { data: categories, error: categoriesError }, { data: goals, error: goalsError }] =
        await Promise.all([
            supabase.from('budgets').select('*').eq('user_id', userId).maybeSingle(),
            supabase.from('categories').select('monthly_limit').eq('user_id', userId),
            supabase.from('savings_goals').select('*').eq('user_id', userId),
        ]);

    if (budgetError || categoriesError || goalsError) {
        throw budgetError || categoriesError || goalsError;
    }

    const monthlyEssentialBaseline = computeEssentialBaseline(budget, categories);
    const emergencyMonths = budget?.emergency_months ?? 4;
    const emergencyTarget = Math.round(monthlyEssentialBaseline * emergencyMonths);

    const emergencyGoal = goals?.find((goal) => goal.type === 'EMERGENCY_FUND') || null;

    return {
        emergencyMonths,
        monthlyEssentialBaseline,
        emergencyTarget,
        emergencyGoal,
        goals: goals || [],
        savedAllocations: budget?.saved_allocations_json || [],
    };
}

export async function updateEmergencyMonths(userId, months) {
    if (!ALLOWED_MONTHS.includes(months)) {
        throw new Error('Invalid emergency duration.');
    }

    const [{ data: budget, error: budgetError }, { data: categories, error: categoriesError }, { data: goals, error: goalsError }] =
        await Promise.all([
            supabase.from('budgets').select('*').eq('user_id', userId).maybeSingle(),
            supabase.from('categories').select('monthly_limit').eq('user_id', userId),
            supabase.from('savings_goals').select('*').eq('user_id', userId),
        ]);

    if (budgetError || categoriesError || goalsError) {
        throw budgetError || categoriesError || goalsError;
    }

    if (!budget) {
        throw new Error('Budget not found for user.');
    }

    const monthlyEssentialBaseline = computeEssentialBaseline(budget, categories);
    const emergencyTarget = Math.round(monthlyEssentialBaseline * months);

    const emergencyGoal = goals?.find((goal) => goal.type === 'EMERGENCY_FUND') || null;
    const previousTarget = emergencyGoal?.target_amount ?? emergencyTarget;
    const currentAmount = Number(emergencyGoal?.current_amount) || 0;
    const wasComplete = currentAmount >= previousTarget;
    const isComplete = currentAmount >= emergencyTarget;

    const updates = [];

    updates.push(
        supabase.from('budgets')
            .update({ emergency_months: months })
            .eq('id', budget.id)
    );

    if (emergencyGoal) {
        updates.push(
            supabase.from('savings_goals')
                .update({ target_amount: emergencyTarget })
                .eq('id', emergencyGoal.id)
        );
    } else {
        updates.push(
            supabase.from('savings_goals').insert({
                user_id: userId,
                type: 'EMERGENCY_FUND',
                name: 'Emergency Fund',
                allocation_percent: 100,
                priority_order: 1,
                target_amount: emergencyTarget,
                current_amount: 0,
                is_active: true,
            })
        );
    }

    await Promise.all(updates);

    let allocationChange = null;
    let savedAllocations = budget.saved_allocations_json || [];

    if (wasComplete && !isComplete) {
        const nonEmergencyGoals = (goals || []).filter((goal) => goal.type !== 'EMERGENCY_FUND');

        if (!Array.isArray(savedAllocations) || savedAllocations.length === 0) {
            savedAllocations = nonEmergencyGoals.map((goal) => ({
                id: goal.id,
                allocation_percent: Number(goal.allocation_percent) || 0,
                is_active: !!goal.is_active,
            }));

            await supabase.from('budgets')
                .update({ saved_allocations_json: savedAllocations })
                .eq('id', budget.id);
        }

        const emergencyUpdates = [];
        if (emergencyGoal) {
            emergencyUpdates.push(
                supabase.from('savings_goals')
                    .update({ allocation_percent: 100, is_active: true })
                    .eq('id', emergencyGoal.id)
            );
        }

        nonEmergencyGoals.forEach((goal) => {
            emergencyUpdates.push(
                supabase.from('savings_goals')
                    .update({ allocation_percent: 0, is_active: false })
                    .eq('id', goal.id)
            );
        });

        await Promise.all(emergencyUpdates);
        allocationChange = 'forced_emergency';
    }

    if (!wasComplete && isComplete) {
        const nonEmergencyGoals = (goals || []).filter((goal) => goal.type !== 'EMERGENCY_FUND');

        if (Array.isArray(savedAllocations) && savedAllocations.length > 0) {
            const restoreUpdates = savedAllocations.map((saved) => {
                const query = supabase.from('savings_goals')
                    .update({
                        allocation_percent: saved.allocation_percent ?? 0,
                        is_active: saved.is_active ?? true,
                    });

                if (saved.id) {
                    return query.eq('id', saved.id);
                }

                return query.eq('user_id', userId).eq('type', saved.type);
            });

            await Promise.all(restoreUpdates);
            await supabase.from('budgets')
                .update({ saved_allocations_json: [] })
                .eq('id', budget.id);
        } else if (nonEmergencyGoals.length > 0) {
            const activeGoals = nonEmergencyGoals.sort((a, b) => (a.priority_order || 0) - (b.priority_order || 0));
            const split = activeGoals.length === 1 ? [100] : [50, 50];
            const restoreUpdates = activeGoals.map((goal, index) =>
                supabase.from('savings_goals')
                    .update({
                        allocation_percent: split[index] ?? 0,
                        is_active: (split[index] ?? 0) > 0,
                    })
                    .eq('id', goal.id)
            );
            await Promise.all(restoreUpdates);
        }

        if (emergencyGoal) {
            await supabase.from('savings_goals')
                .update({ allocation_percent: 0, is_active: true })
                .eq('id', emergencyGoal.id);
        }

        allocationChange = 'restore_previous';
    }

    return {
        emergencyMonths: months,
        monthlyEssentialBaseline,
        emergencyTarget,
        emergencyGoal: {
            ...(emergencyGoal || {}),
            target_amount: emergencyTarget,
            current_amount: currentAmount,
        },
        allocationChange,
    };
}

function computeEssentialBaseline(budget, categories = []) {
    const fixed = Number(budget?.fixed_expenses_total) || 0;
    const groceriesLimit = getCategoryLimit(categories, 'groceries');
    const transportLimit = getCategoryLimit(categories, 'transport');
    return fixed + groceriesLimit + transportLimit;
}

function getCategoryLimit(categories, target) {
    const normalizedTarget = normalizeCategory(target);
    const row = (categories || []).find((cat) => normalizeCategory(cat.name) === normalizedTarget);
    if (!row) {
        console.warn(`Missing ${target} category for emergency baseline. Using 0.`);
        return 0;
    }
    return Number(row.monthly_limit) || 0;
}

function normalizeCategory(name) {
    return String(name || '').toLowerCase().replace(/[\s_]+/g, '');
}
