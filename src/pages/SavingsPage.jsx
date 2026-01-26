import React from 'react';
import { TrendingUp, Heart } from 'lucide-react';
import { Card, ProgressRing } from '../components/ui';
import { useBudget } from '../context/BudgetContext';

export function SavingsPage() {
    const { budgetData } = useBudget();

    return (
        <div className="space-y-5 animate-fadeInUp">
            {/* Savings Goals */}
            {budgetData.savingsGoals.map((goal, index) => {
                const progress = (goal.current / goal.goal) * 100;

                return (
                    <Card key={index} className="rounded-3xl p-6">
                        <div className="flex items-center gap-3 mb-5">
                            <div className="p-3 rounded-2xl bg-stone-100">
                                {index === 0 ? (
                                    <TrendingUp className="w-6 h-6 text-stone-600" />
                                ) : (
                                    <Heart className="w-6 h-6 text-stone-600" />
                                )}
                            </div>
                            <div>
                                <h3 className="font-medium text-stone-800">{goal.name}</h3>
                                <p className="text-sm text-stone-500">Goal: ${goal.goal.toLocaleString()}</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-6 mb-5">
                            {/* Circular Progress */}
                            <ProgressRing
                                percentage={progress}
                                size={110}
                                strokeWidth={6}
                            />

                            {/* Goal Info */}
                            <div className="flex-1 pt-2">
                                <div className="mb-4">
                                    <p className="text-xs text-stone-500 mb-1">Current</p>
                                    <p className="font-display text-3xl font-semibold text-stone-800 leading-none">
                                        ${goal.current.toLocaleString()}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-stone-500 mb-1">Remaining</p>
                                    <p className="text-lg font-semibold text-stone-600">
                                        ${(goal.goal - goal.current).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-stone-200/60 space-y-1">
                            <div className="flex justify-between text-sm">
                                <span className="text-stone-600">Monthly contribution</span>
                                <span className="font-medium text-stone-800">${goal.monthly}</span>
                            </div>
                            <div className="flex justify-between text-xs">
                                <span className="text-stone-500">Est. completion</span>
                                <span className="text-stone-600">
                                    {Math.ceil((goal.goal - goal.current) / goal.monthly)} months
                                </span>
                            </div>
                        </div>
                    </Card>
                );
            })}

            {/* Add Goal Button */}
            <Card variant="outlined" className="rounded-2xl p-6 text-left w-full" onClick={() => { }}>
                <p className="font-medium text-stone-700 mb-1">Start a New Goal</p>
                <p className="text-sm text-stone-500">Emergency, travel, or custom</p>
            </Card>
        </div>
    );
}
