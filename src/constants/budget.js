export const EMPTY_BUDGET_DATA = {
    income: 0,
    fixedExpenses: 0,
    savings: 0,
    savingsGoal: null,
    savingsStyle: null,
    savingsMonthlyTarget: 0,
    savingsTarget: 0,
    categories: {},
    savingsGoals: [],
};

export const calculateTotals = (categories) => {
    const totalSpent = Object.values(categories).reduce((sum, cat) => sum + cat.spent, 0);
    const totalBudget = Object.values(categories).reduce((sum, cat) => sum + cat.allocated, 0);
    return { totalSpent, totalBudget };
};
