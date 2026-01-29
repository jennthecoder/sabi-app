import React from 'react';
import { TrendingUp, ShieldAlert } from 'lucide-react';
import { Card } from '../components/ui';
import { Button } from '../components/ui/Button';
import { useBudget } from '../context/BudgetContext';
import { useNavigate } from 'react-router-dom';

export function SavingsPage() {
    const { budgetData } = useBudget();
    const navigate = useNavigate();
    const emergencyGoal = budgetData.savingsGoals.find((goal) => goal.type === 'EMERGENCY_FUND');
    const activeGoals = budgetData.savingsGoals
        .filter((goal) => goal.type !== 'EMERGENCY_FUND')
        .sort((a, b) => a.priorityOrder - b.priorityOrder);

    return (
        <div className="space-y-5 animate-fadeInUp">
            {emergencyGoal && (
                <Card className="rounded-3xl p-6 space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-stone-100">
                            <ShieldAlert className="w-6 h-6 text-stone-600" />
                        </div>
                        <div className="flex-1">
                            <h3 className="font-medium text-stone-800">{emergencyGoal.name}</h3>
                            <p className="text-sm text-stone-500">Target: ${emergencyGoal.targetAmount.toLocaleString()}</p>
                        </div>
                        <Button
                            variant="outline"
                            className="px-3 py-1 text-xs"
                            onClick={() => navigate('/settings/emergency')}
                        >
                            Edit
                        </Button>
                    </div>

                    <div className="flex justify-between text-sm">
                        <span className="text-stone-600">Current</span>
                        <span className="font-medium text-stone-800">${emergencyGoal.currentAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-xs text-stone-500">
                        <span>Allocation</span>
                        <span>{Math.round(emergencyGoal.allocationPercent)}%</span>
                    </div>
                </Card>
            )}

            {activeGoals.length > 0 && (
                <div className="space-y-3">
                    <h3 className="font-medium text-stone-800 px-1">Active goals</h3>
                    {activeGoals.map((goal) => (
                        <Card key={goal.id} className="rounded-2xl p-5 space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="font-medium text-stone-800">{goal.name}</span>
                                <span className="text-sm text-stone-500">{Math.round(goal.allocationPercent)}%</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-stone-600">Target</span>
                                <span className="font-medium text-stone-800">${goal.targetAmount.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-xs text-stone-500">
                                <span>Current</span>
                                <span>${goal.currentAmount.toLocaleString()}</span>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            {!emergencyGoal && activeGoals.length === 0 && (
                <Card className="rounded-3xl p-6 text-center">
                    <div className="flex flex-col items-center gap-3">
                        <div className="p-3 rounded-2xl bg-stone-100">
                            <TrendingUp className="w-6 h-6 text-stone-600" />
                        </div>
                        <div>
                            <p className="font-medium text-stone-800">No savings goals yet</p>
                            <p className="text-sm text-stone-500">Complete onboarding to create your plan.</p>
                        </div>
                    </div>
                </Card>
            )}
        </div>
    );
}
