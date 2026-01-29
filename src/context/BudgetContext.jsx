import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { EMPTY_BUDGET_DATA, calculateTotals } from '../constants/budget';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

const BudgetContext = createContext(null);

export function BudgetProvider({ children }) {
    const { user } = useAuth();
    const [budgetData, setBudgetData] = useState(EMPTY_BUDGET_DATA);
    const [loading, setLoading] = useState(true);

    useBudgetDataLoader(user, setBudgetData, setLoading);

    const { totalSpent, totalBudget } = useMemo(
        () => calculateTotals(budgetData.categories),
        [budgetData.categories]
    );

    const updateCategoryBudget = (categoryId, newBudget) => {
        setBudgetData((prev) => ({
            ...prev,
            categories: {
                ...prev.categories,
                [categoryId]: {
                    ...(prev.categories[categoryId] || {}),
                    allocated: newBudget,
                    budget: newBudget,
                },
            },
        }));
    };

    const value = {
        budgetData,
        totalSpent,
        totalBudget,
        updateCategoryBudget,
        loading,
    };

    return (
        <BudgetContext.Provider value={value}>
            {children}
        </BudgetContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useBudget() {
    const context = useContext(BudgetContext);
    if (!context) {
        throw new Error('useBudget must be used within a BudgetProvider');
    }
    return context;
}

function mapCategoryNameToId(name) {
    if (!name) return null;
    const normalized = String(name).toLowerCase().replace(/[\s_]+/g, '');
    const map = {
        fooddelivery: 'foodDelivery',
        groceries: 'groceries',
        shopping: 'shopping',
        fun: 'fun',
        transport: 'transport',
    };
    return map[normalized] || null;
}

function mapCategories(rows = []) {
    return rows.reduce((acc, row) => {
        const id = mapCategoryNameToId(row.name);
        if (!id) return acc;
        acc[id] = {
            allocated: Number(row.monthly_limit) || 0,
            spent: Number(row.spent) || 0,
            budget: Number(row.monthly_limit) || 0,
            transactions: 0,
            paused: !!row.paused,
        };
        return acc;
    }, {});
}

function mapBudgetRow(budget, categories, savingsGoals = []) {
    if (!budget) {
        return { ...EMPTY_BUDGET_DATA, categories };
    }

    return {
        income: Number(budget.net_income ?? budget.monthly_income) || 0,
        payFrequency: budget.pay_frequency || null,
        paycheckAmount: Number(budget.paycheck_amount) || 0,
        incomeManuallyOverridden: budget.income_manually_overridden || false,
        fixedExpenses: Number(budget.fixed_expenses_total) || 0,
        savings: Number(budget.savings_monthly_target) || 0,
        savingsGoal: budget.savings_goal ?? null,
        savingsStyle: budget.savings_style ?? null,
        savingsMonthlyTarget: Number(budget.savings_monthly_target) || 0,
        savingsTarget: Number(budget.savings_target) || 0,
        categories,
        savingsGoals,
    };
}

function mapSavingsGoals(rows = []) {
    return (rows || []).map((row) => ({
        id: row.id,
        type: row.type,
        name: row.name,
        allocationPercent: Number(row.allocation_percent) || 0,
        priorityOrder: Number(row.priority_order) || 0,
        targetAmount: Number(row.target_amount) || 0,
        currentAmount: Number(row.current_amount) || 0,
        isActive: !!row.is_active,
    }));
}

// Load budget + categories from Supabase
function useBudgetDataLoader(user, setBudgetData, setLoading) {
    useEffect(() => {
        let active = true;
        const load = async () => {
            if (!user) {
                if (active) {
                    setBudgetData(EMPTY_BUDGET_DATA);
                    setLoading(false);
                }
                return;
            }

            if (active) setLoading(true);

            const [{ data: budget, error: budgetError }, { data: categories, error: categoriesError }, { data: goals, error: goalsError }] =
                await Promise.all([
                    supabase.from('budgets').select('*').eq('user_id', user.id).maybeSingle(),
                    supabase.from('categories').select('*').eq('user_id', user.id),
                    supabase.from('savings_goals').select('*').eq('user_id', user.id),
                ]);

            if (!active) return;

            if (budgetError || categoriesError || goalsError) {
                console.error('Error loading budget data', budgetError || categoriesError || goalsError);
                setBudgetData(EMPTY_BUDGET_DATA);
                setLoading(false);
                return;
            }

            const mappedCategories = mapCategories(categories);
            const mappedGoals = mapSavingsGoals(goals);
            setBudgetData(mapBudgetRow(budget, mappedCategories, mappedGoals));
            setLoading(false);
        };

        load();
        return () => {
            active = false;
        };
    }, [user, setBudgetData, setLoading]);
}
