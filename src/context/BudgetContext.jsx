import React, { createContext, useContext, useState, useMemo } from 'react';
import { INITIAL_BUDGET_DATA, calculateTotals } from '../constants/budget';

const BudgetContext = createContext(null);

export function BudgetProvider({ children }) {
    const [budgetData, setBudgetData] = useState(INITIAL_BUDGET_DATA);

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
                    ...prev.categories[categoryId],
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
