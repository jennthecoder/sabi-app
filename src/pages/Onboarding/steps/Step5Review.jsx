import React, { useEffect, useState } from 'react';
import { CheckCircle, AlertTriangle } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { computeBudget } from '../../../services/budgetLogic';
import { createOrUpdateBudgetProfile } from '../../../services/budgetService';
import { useAuth } from '../../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

export function Step5Review({ data }) {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [computed, setComputed] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        // Run logic locally for preview
        const result = computeBudget({
            income: data.netIncome,
            fixedExpenses: data.fixedExpensesTotal,
            householdSize: data.householdSize,
            savingsStyle: data.savingsStyle,
            customSavingsAmount: data.customSavingsAmount
        });
        setComputed(result);
    }, [data]);

    const handleConfirm = async () => {
        if (!user) return;
        setSaving(true);
        try {
            const { success, error } = await createOrUpdateBudgetProfile(user.id, {
                income: parseFloat(data.netIncome),
                fixedExpenses: data.fixedExpensesTotal,
                fixedExpensesDetail: data.fixedExpensesDetail,
                householdSize: data.householdSize,
                savingsStyle: data.savingsStyle,
                savingsGoal: data.savingsGoal,
                customSavingsAmount: data.customSavingsAmount,
                emergencyStatus: data.emergencyStatus,
                selectedGoals: data.selectedGoals,
                goalAllocations: data.goalAllocations,
                emergencyMonths: data.emergencyMonths,
            });

            if (success) {
                toast.success("Budget created successfully!");
                navigate('/dashboard'); // Assuming dashboard route exists
            } else {
                throw error;
            }
        } catch (err) {
            console.error(err);
            toast.error("Failed to save budget. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    if (!computed) return null;

    return (
        <div className="space-y-6 animate-fadeInUp pb-24">
            <div className="text-center mb-6">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold text-stone-800 font-display">Your Budget Plan</h2>
                <p className="text-stone-500 mt-2">Here's your recommended monthly budget.</p>
            </div>

            {computed.warnings.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3 text-sm text-amber-800">
                    <AlertTriangle className="w-5 h-5 shrink-0" />
                    <div className="space-y-1">
                        {computed.warnings.map((w, i) => <p key={i}>{w}</p>)}
                    </div>
                </div>
            )}

            <div className="space-y-4">
                {/* Proposed Allocation */}
                <div className="bg-stone-900 text-stone-50 rounded-2xl p-6 shadow-xl">
                    <div className="flex justify-between items-end mb-4">
                        <div>
                            <p className="text-stone-400 text-sm">Monthly Savings</p>
                            <p className="text-3xl font-bold">${computed.savings}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-stone-400 text-sm">Spendable</p>
                            <p className="text-xl font-semibold">${Object.values(computed.allocations).reduce((a, b) => a + b, 0)}</p>
                        </div>
                    </div>
                    <div className="h-2 bg-stone-800 rounded-full overflow-hidden flex">
                        <div style={{ width: '100%' }} className="bg-green-400" />
                    </div>
                </div>

                <div className="bg-white border border-stone-200 rounded-2xl p-2">
                    {Object.entries(computed.allocations).map(([key, amount], i) => (
                        <div key={key} className={`flex items-center justify-between p-4 ${i !== 0 ? 'border-t border-stone-100' : ''}`}>
                            <span className="capitalize font-medium text-stone-700">{key.replace('_', ' ')}</span>
                            <span className="font-bold text-stone-900">${amount}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-md border-t border-stone-200 safe-bottom">
                <Button
                    onClick={handleConfirm}
                    disabled={saving}
                    className="w-full py-4 text-lg"
                >
                    {saving ? 'Creating Budget...' : 'Confirm & Start'}
                </Button>
            </div>
        </div>
    );
}
