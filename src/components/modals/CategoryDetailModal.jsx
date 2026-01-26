import React, { useMemo } from 'react';
import { X } from 'lucide-react';
import { ProgressBar, Badge, Button } from '../ui';
import { getCategoryIcon, getCategoryName } from '../../constants/categories';

export function CategoryDetailModal({ isOpen, onClose, categoryId, categoryData }) {
    const percentage = categoryData ? (categoryData.spent / categoryData.budget) * 100 : 0;
    const isWarning = percentage >= 75;
    const isPaused = percentage >= 100;

    const transactions = useMemo(() => {
        if (!categoryData) return [];
        return [...Array(Math.min(5, categoryData?.transactions || 0))].map((_, i) => ({
            amount: ((i + 1) * 15 + 10) % 50 + 10 // Deterministic mock data
        }));
    }, [categoryData]);

    if (!isOpen || !categoryData) return null;

    const categoryName = getCategoryName(categoryId);

    return (
        <div
            className="fixed inset-0 bg-stone-900/30 backdrop-blur-sm z-50 animate-fadeInUp"
            onClick={onClose}
        >
            <div
                className="absolute inset-x-0 bottom-0 glass-card rounded-t-3xl p-6 shadow-xl max-h-[85vh] overflow-y-auto animate-slideInFromBottom"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-stone-100">
                            {React.createElement(getCategoryIcon(categoryId), { className: "w-6 h-6 text-stone-600" })}
                        </div>
                        <div>
                            <h3 className="font-medium text-stone-800 text-lg">{categoryName}</h3>
                            {isPaused && <Badge variant="paused" className="mt-1">Category Paused</Badge>}
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full transition-colors active:scale-95"
                    >
                        <X className="w-5 h-5 text-stone-600" />
                    </button>
                </div>

                <div className="space-y-5">
                    {/* Spending Summary */}
                    <div className="glass-card rounded-2xl p-5 bg-white/40">
                        <div className="flex items-baseline justify-between mb-3">
                            <span className="font-display text-3xl font-semibold text-stone-800">
                                ${categoryData.spent}
                            </span>
                            <span className="text-sm text-stone-500">of ${categoryData.budget}</span>
                        </div>
                        <ProgressBar
                            percentage={percentage}
                            status={isPaused ? 'paused' : isWarning ? 'warning' : 'normal'}
                            height="h-1.5"
                            className="mb-2"
                        />
                        <div className="flex justify-between text-sm">
                            <span className="font-medium text-stone-600">{Math.round(percentage)}%</span>
                            <span className="text-stone-500">${categoryData.budget - categoryData.spent} remaining</span>
                        </div>
                    </div>

                    {/* Recent Transactions */}
                    <div>
                        <h4 className="text-sm font-medium text-stone-700 mb-3">Recent Transactions</h4>
                        <div className="space-y-2">
                            {transactions.map((transaction, i) => (
                                <div key={i} className="flex items-center justify-between py-2.5 border-b border-stone-200/60 last:border-0">
                                    <div>
                                        <p className="text-sm font-medium text-stone-800">Transaction {i + 1}</p>
                                        <p className="text-xs text-stone-500">2 days ago</p>
                                    </div>
                                    <span className="text-sm font-medium text-stone-800">
                                        ${transaction.amount}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Paused Notice */}
                    {isPaused && (
                        <div className="bg-amber-50/60 border border-amber-200/50 rounded-2xl p-4">
                            <p className="text-sm text-stone-700 mb-3 leading-relaxed">
                                This category is paused because you've reached 100% of your budget.
                                You can reallocate funds from another category or wait until next month.
                            </p>
                            <Button variant="outline" className="w-full">
                                Reallocate Funds
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
