import { supabase } from '../lib/supabase';
import { computeBudget } from './budgetLogic';

/**
 * Saves or updates the user's budget profile and automatically recalculates/saves categories.
 * 
 * @param {string} userId
 * @param {Object} profileData
 * @param {number} profileData.income
 * @param {number} profileData.fixedExpenses
 * @param {Array} profileData.fixedExpensesDetail
 * @param {string} profileData.householdSize
 * @param {string} profileData.savingsStyle
 * @param {string} profileData.savingsGoal
 * @param {number} [profileData.customSavingsAmount]
 * @returns {Promise<{ success: boolean, error: any, budget: Object }>}
 */
export async function createOrUpdateBudgetProfile(userId, profileData) {
    try {
        // 1. Compute the budget in-memory first
        const computed = computeBudget({
            income: profileData.income,
            fixedExpenses: profileData.fixedExpenses,
            householdSize: profileData.householdSize,
            savingsStyle: profileData.savingsStyle,
            customSavingsAmount: profileData.customSavingsAmount
        });
        const emergencyMonths = profileData.emergencyMonths ?? 4;
        const essentialBaseline = Number(profileData.fixedExpenses) +
            (Number(computed.allocations.groceries) || 0) +
            (Number(computed.allocations.transport) || 0);
        const emergencyTarget = Math.round(essentialBaseline * emergencyMonths);
        const emergencyStatus = profileData.emergencyStatus;
        const savedAllocations = emergencyStatus === 'FOUR_PLUS_MONTHS'
            ? buildSavedAllocations(profileData)
            : [];

        // 2. Upsert the Budget Record
        // We first need to check if a budget exists for this user to get the ID, or let Supabase handle it.
        // But for categories, we need the budget_id (actually schema says user_id is FK for categories too).

        // Let's just update the single row in 'budgets' for this user. 
        // Assuming 1:1 relationship enforced by app logic (though schema allows many).
        // tailored for "current active budget".

        // First, check if a budget exists
        const { data: existingBudget } = await supabase
            .from('budgets')
            .select('id')
            .eq('user_id', userId)
            .single();

        let budgetId;

        // Prepare budget payload
        const budgetPayload = {
            user_id: userId,
            monthly_income: profileData.income, // Legacy field, keeping for compatibility
            net_income: profileData.income,
            pay_frequency: profileData.payFrequency || null,
            paycheck_amount: profileData.paycheckAmount || null,
            income_manually_overridden: profileData.incomeManuallyOverridden || false,
            fixed_expenses_total: profileData.fixedExpenses,
            fixed_expenses_detail: profileData.fixedExpensesDetail,
            household_size: profileData.householdSize,
            savings_style: profileData.savingsStyle,
            savings_goal: profileData.savingsGoal,
            savings_monthly_target: computed.savings,
            savings_target: computed.savings * 12, // Rough annual target for legacy field
            emergency_months: emergencyMonths,
            saved_allocations_json: savedAllocations,
        };

        if (existingBudget) {
            budgetId = existingBudget.id;
            const { error } = await supabase
                .from('budgets')
                .update(budgetPayload)
                .eq('id', budgetId);
            if (error) throw error;
        } else {
            const { data, error } = await supabase
                .from('budgets')
                .insert(budgetPayload)
                .select()
                .single();
            if (error) throw error;
            budgetId = data.id;
        }

        // 3. Update Categories
        // We delete existing categories for this user and recreate them to ensure sync with new logic.
        // (Or update if name matches, but recreation is safer for "Reset" logic during onboarding).

        // Delete all categories for user
        const { error: deleteError } = await supabase
            .from('categories')
            .delete()
            .eq('user_id', userId);

        if (deleteError) throw deleteError;

        // Insert new allocations
        const categoryInserts = Object.entries(computed.allocations).map(([name, amount]) => ({
            user_id: userId,
            name: formatCategoryName(name), // "food_delivery" -> "Food Delivery"
            monthly_limit: amount,
            spent: 0,
            paused: false
        }));

        if (categoryInserts.length > 0) {
            const { error: insertError } = await supabase
                .from('categories')
                .insert(categoryInserts);
            if (insertError) throw insertError;
        }

        await upsertSavingsGoals(userId, {
            emergencyStatus,
            selectedGoals: profileData.selectedGoals,
            goalAllocations: profileData.goalAllocations
        }, emergencyTarget);

        return { success: true, budget: computed };
    } catch (error) {
        console.error('Error saving budget:', error);
        return { success: false, error };
    }
}

function formatCategoryName(key) {
    // food_delivery -> Food Delivery
    return key.split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
}

async function upsertSavingsGoals(userId, profile, emergencyTarget) {
    const { error: deleteError } = await supabase
        .from('savings_goals')
        .delete()
        .eq('user_id', userId);
    if (deleteError) throw deleteError;

    const emergencyStatus = profile?.emergencyStatus;
    const emergencyComplete = emergencyStatus === 'FOUR_PLUS_MONTHS';
    const selectedGoals = Array.isArray(profile?.selectedGoals) ? profile.selectedGoals : [];
    const goalAllocations = profile?.goalAllocations || {};

    const goals = [];

    goals.push({
        user_id: userId,
        type: 'EMERGENCY_FUND',
        name: 'Emergency Fund',
        allocation_percent: emergencyComplete ? 0 : 100,
        priority_order: 1,
        target_amount: emergencyTarget,
        current_amount: 0,
        is_active: true,
    });

    if (emergencyComplete) {
        let priority = 2;
        selectedGoals.slice(0, 2).forEach((goal) => {
            const type = goal.type;
            if (!type) return;
            const name = type === 'CUSTOM' ? goal.name || 'Custom Goal' : goal.name || type;
            const allocation = Number(goalAllocations[type]) || 0;
            goals.push({
                user_id: userId,
                type,
                name,
                allocation_percent: allocation,
                priority_order: priority,
                target_amount: 0,
                current_amount: 0,
                is_active: allocation > 0,
            });
            priority += 1;
        });
    }

    if (goals.length > 0) {
        const { error: insertError } = await supabase
            .from('savings_goals')
            .insert(goals);
        if (insertError) throw insertError;
    }
}

function buildSavedAllocations(profileData) {
    const selectedGoals = Array.isArray(profileData.selectedGoals) ? profileData.selectedGoals : [];
    const goalAllocations = profileData.goalAllocations || {};

    return selectedGoals.slice(0, 2).map((goal) => ({
        type: goal.type,
        allocation_percent: Number(goalAllocations[goal.type]) || 0,
        is_active: true,
        name: goal.name || goal.type,
    }));
}

/**
 * Updates the user's income information and optionally triggers budget recalculation
 *
 * @param {string} userId
 * @param {Object} incomeData
 * @param {string} incomeData.payFrequency - WEEKLY, BIWEEKLY, SEMIMONTHLY, or MONTHLY
 * @param {number} incomeData.paycheckAmount - Take-home per paycheck
 * @param {number} incomeData.netIncome - Computed monthly income
 * @param {boolean} incomeData.incomeManuallyOverridden - Whether user manually edited the amount
 * @param {boolean} [recalculateBudget=false] - Whether to recalculate budget allocations
 * @returns {Promise<{ success: boolean, error: any, data: Object }>}
 */
export async function updateIncome(userId, incomeData, recalculateBudget = false) {
    try {
        // Update budgets table with new income fields
        const updatePayload = {
            pay_frequency: incomeData.payFrequency,
            paycheck_amount: incomeData.paycheckAmount,
            net_income: incomeData.netIncome,
            monthly_income: incomeData.netIncome, // Keep legacy field in sync
            income_manually_overridden: incomeData.incomeManuallyOverridden || false,
        };

        const { data, error } = await supabase
            .from('budgets')
            .update(updatePayload)
            .eq('user_id', userId)
            .select()
            .single();

        if (error) throw error;

        // If requested, recalculate the entire budget profile with new income
        if (recalculateBudget) {
            // Fetch current budget to get other needed fields
            const { data: currentBudget, error: fetchError } = await supabase
                .from('budgets')
                .select('*')
                .eq('user_id', userId)
                .single();

            if (fetchError) throw fetchError;

            // Trigger full budget recalculation using createOrUpdateBudgetProfile
            await createOrUpdateBudgetProfile(userId, {
                income: incomeData.netIncome,
                payFrequency: incomeData.payFrequency,
                paycheckAmount: incomeData.paycheckAmount,
                incomeManuallyOverridden: incomeData.incomeManuallyOverridden,
                fixedExpenses: currentBudget.fixed_expenses_total,
                fixedExpensesDetail: currentBudget.fixed_expenses_detail,
                householdSize: currentBudget.household_size,
                savingsStyle: currentBudget.savings_style,
                savingsGoal: currentBudget.savings_goal,
                customSavingsAmount: null,
                emergencyMonths: currentBudget.emergency_months,
                emergencyStatus: null, // Will be inferred
                selectedGoals: [],
                goalAllocations: {},
            });
        }

        return { success: true, data };
    } catch (error) {
        console.error('Error updating income:', error);
        return { success: false, error };
    }
}
