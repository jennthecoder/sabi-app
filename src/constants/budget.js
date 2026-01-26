export const INITIAL_BUDGET_DATA = {
    income: 5000,
    savings: 1000,
    categories: {
        foodDelivery: { allocated: 400, spent: 320, budget: 400, transactions: 12 },
        shopping: { allocated: 500, spent: 475, budget: 500, transactions: 8 },
        groceries: { allocated: 600, spent: 420, budget: 600, transactions: 15 },
        fun: { allocated: 800, spent: 450, budget: 800, transactions: 6 },
        transport: { allocated: 300, spent: 180, budget: 300, transactions: 10 },
    },
    savingsGoals: [
        { name: 'Emergency Fund', current: 3200, goal: 5000, monthly: 500 },
        { name: 'Travel Fund', current: 1500, goal: 3000, monthly: 300 },
    ],
};

export const calculateTotals = (categories) => {
    const totalSpent = Object.values(categories).reduce((sum, cat) => sum + cat.spent, 0);
    const totalBudget = Object.values(categories).reduce((sum, cat) => sum + cat.allocated, 0);
    return { totalSpent, totalBudget };
};
