import React from 'react';
import { Card } from '../components/ui';
import { useBudget } from '../context/BudgetContext';
import { getCategoryIcon, getCategoryName } from '../constants/categories';

export function BudgetPage({ onCategoryEdit }) {
    const { budgetData, totalBudget } = useBudget();
    const totalBudgetSafe = Number(totalBudget) || 0;
    const savingsLabel = budgetData.savingsStyle ? `Savings (${budgetData.savingsStyle})` : 'Savings Target';
    const unallocated = Math.max(
        (budgetData.income - budgetData.fixedExpenses) - (budgetData.savings + totalBudgetSafe),
        0
    );

    return (
        <div className="space-y-5 animate-fadeInUp">
            {/* Budget Overview */}
            <Card className="rounded-3xl p-6">
                <h2 className="font-medium text-stone-800 mb-6">Monthly Budget</h2>

                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-stone-600">Monthly Income</span>
                        <span className="font-display text-2xl font-semibold text-stone-800">
                            ${budgetData.income.toLocaleString()}
                        </span>
                    </div>

                    <div className="h-px bg-stone-200/60" />

                    <div className="flex items-center justify-between">
                        <div>
                            <span className="text-sm text-stone-600 block">{savingsLabel}</span>
                        </div>
                        <span className="font-display text-2xl font-semibold text-stone-800">
                            ${budgetData.savings.toLocaleString()}
                        </span>
                    </div>

                    <div className="h-px bg-stone-200/60" />

                    <div className="flex items-center justify-between">
                        <span className="text-sm text-stone-600">Available to Spend</span>
                        <span className="font-display text-2xl font-semibold text-stone-800">
                            ${totalBudgetSafe.toLocaleString()}
                        </span>
                    </div>
                </div>
            </Card>

            {/* Category Allocations */}
            <div>
                <div className="flex items-center justify-between mb-3 px-1">
                    <h3 className="font-medium text-stone-800">Spending Plan</h3>
                    <span className="text-xs text-stone-500">${totalBudgetSafe.toLocaleString()} total</span>
                </div>
                <div className="space-y-2.5">
                    {Object.entries(budgetData.categories).map(([key, data]) => {
                        const Icon = getCategoryIcon(key);
                        const categoryName = getCategoryName(key);
                        const percentage = totalBudgetSafe > 0 ? (data.allocated / totalBudgetSafe) * 100 : 0;

                        return (
                            <button
                                key={key}
                                onClick={() => onCategoryEdit(key)}
                                className="w-full glass-card rounded-2xl p-4 shadow-sm text-left active:scale-98 transition-transform"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 bg-stone-100 rounded-xl">
                                        <Icon className="w-5 h-5 text-stone-600" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-medium text-stone-800 text-sm">{categoryName}</h4>
                                        <p className="text-xs text-stone-500 mt-0.5">{Math.round(percentage)}% of budget</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-display text-xl font-semibold text-stone-800">
                                            ${data.allocated}
                                        </p>
                                        <p className="text-xs text-stone-500 mt-0.5">Tap to edit</p>
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Budget Balance Indicator */}
            <Card className="rounded-2xl p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-stone-800" />
                        <span className="text-sm text-stone-600">Unallocated</span>
                    </div>
                    <span className="text-sm font-medium text-stone-800">${unallocated.toLocaleString()}</span>
                </div>
            </Card>
        </div>
    );
}
