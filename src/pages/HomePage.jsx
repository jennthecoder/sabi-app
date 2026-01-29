import React from 'react';
import { TrendingUp, AlertCircle, Sparkles, ChevronRight } from 'lucide-react';
import { Card, ProgressRing, ProgressBar, Badge } from '../components/ui';
import { useBudget } from '../context/BudgetContext';
import { getCategoryIcon, getCategoryName } from '../constants/categories';

export function HomePage({ onCategoryClick }) {
    const { budgetData, totalSpent, totalBudget } = useBudget();
    const totalBudgetSafe = Number(totalBudget) || 0;
    const totalSpentSafe = Number(totalSpent) || 0;
    const percentage = totalBudgetSafe > 0 ? (totalSpentSafe / totalBudgetSafe) * 100 : 0;
    const remaining = Math.max(totalBudgetSafe - totalSpentSafe, 0);

    const categoryEntries = Object.entries(budgetData.categories);
    const topCategory = categoryEntries.reduce(
        (best, [key, data]) => {
            const pct = data.budget > 0 ? (data.spent / data.budget) * 100 : 0;
            if (!best || pct > best.pct) return { key, data, pct };
            return best;
        },
        null
    );

    return (
        <div className="space-y-5">
            {/* Quick Stats Card */}
            <Card className="rounded-3xl p-6 animate-fadeInUp">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="font-medium text-stone-800">This Month</h2>
                    <Badge>On Track</Badge>
                </div>

                <div className="flex items-start gap-6 mb-6">
                    {/* Circular Progress */}
                    <ProgressRing percentage={percentage} size={100} strokeWidth={5} />

                    {/* Spending Info */}
                    <div className="flex-1 pt-1">
                        <div className="mb-4">
                            <p className="text-xs text-stone-500 mb-1">Spent</p>
                            <p className="font-display text-3xl font-semibold text-stone-800 leading-none">
                                ${totalSpentSafe.toLocaleString()}
                            </p>
                            <p className="text-sm text-stone-500 mt-1">
                                of ${totalBudgetSafe.toLocaleString()}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-stone-500 mb-1">Remaining</p>
                            <p className="text-lg font-semibold text-stone-600">
                                ${remaining.toLocaleString()}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Savings */}
                <div className="pt-5 border-t border-stone-200/60">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs text-stone-500 mb-1">Saved this month</p>
                            <p className="font-display text-2xl font-semibold text-stone-800">
                                ${budgetData.savings.toLocaleString()}
                            </p>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-stone-100 flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-stone-600" />
                        </div>
                    </div>
                </div>
            </Card>

            {/* Categories */}
            <div>
                <h3 className="font-medium text-stone-800 mb-3 px-1">Spending Categories</h3>
                <div className="space-y-3">
                    {Object.entries(budgetData.categories).map(([key, data], index) => {
                        const Icon = getCategoryIcon(key);
                        const categoryName = getCategoryName(key);
                        const catPercentage = data.budget > 0 ? (data.spent / data.budget) * 100 : 0;
                        const isWarning = catPercentage >= 75;
                        const isPaused = catPercentage >= 100;

                        return (
                            <button
                                key={key}
                                onClick={() => onCategoryClick(key)}
                                className={`category-card w-full glass-card rounded-2xl p-4 shadow-sm text-left animate-fadeInUp`}
                                style={{ animationDelay: `${index * 100}ms` }}
                            >
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="p-2.5 rounded-xl bg-stone-100">
                                        <Icon className="w-5 h-5 text-stone-600" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2">
                                            <h4 className="font-medium text-stone-800">{categoryName}</h4>
                                            {isPaused && <Badge variant="paused">Paused</Badge>}
                                            {isWarning && !isPaused && <Badge variant="warning">Alert</Badge>}
                                        </div>
                                        <p className="text-sm text-stone-500 mt-0.5">
                                            ${data.spent} / ${data.budget}
                                        </p>
                                    </div>
                                    <ChevronRight className="w-5 h-5 text-stone-400" />
                                </div>

                                <ProgressBar
                                    percentage={catPercentage}
                                    status={isPaused ? 'paused' : isWarning ? 'warning' : 'normal'}
                                />

                                <div className="flex items-center justify-between mt-2.5">
                                    <span className="text-xs font-medium text-stone-600">{Math.round(catPercentage)}%</span>
                                    <span className="text-xs text-stone-500">${data.budget - data.spent} left</span>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Insights */}
            {(topCategory || budgetData.savingsMonthlyTarget > 0) && (
                <div className="space-y-3 animate-fadeInUp delay-300">
                    <h3 className="font-medium text-stone-800 mb-3 px-1">Insights</h3>

                    {topCategory && (
                        <Card variant="highlight" className="rounded-2xl p-4">
                            <div className="flex gap-3">
                                <div className="p-2 bg-amber-100/60 rounded-xl h-fit">
                                    <AlertCircle className="w-4 h-4 text-amber-700" />
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium text-stone-800 text-sm mb-1">
                                        {getCategoryName(topCategory.key)} at {Math.round(topCategory.pct)}%
                                    </p>
                                    <p className="text-xs text-stone-600 leading-relaxed">
                                        ${Math.max(topCategory.data.budget - topCategory.data.spent, 0)} left in this category.
                                    </p>
                                </div>
                            </div>
                        </Card>
                    )}

                    {budgetData.savingsMonthlyTarget > 0 && (
                        <Card className="rounded-2xl p-4">
                            <div className="flex gap-3">
                                <div className="p-2 bg-stone-100 rounded-xl h-fit">
                                    <Sparkles className="w-4 h-4 text-stone-600" />
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium text-stone-800 text-sm mb-1">Savings target this month</p>
                                    <p className="text-xs text-stone-600 leading-relaxed">
                                        ${budgetData.savingsMonthlyTarget.toLocaleString()} planned for savings.
                                    </p>
                                </div>
                            </div>
                        </Card>
                    )}
                </div>
            )}
        </div>
    );
}
