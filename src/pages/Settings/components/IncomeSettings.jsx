import React, { useState, useMemo } from 'react';
import { DollarSign, Calendar, Edit2, RotateCcw, Info, DollarSignIcon } from 'lucide-react';
import { Card } from '../../../components/ui';
import { Button } from '../../../components/ui/Button';
import { useBudget } from '../../../context/BudgetContext';
import { useAuth } from '../../../context/AuthContext';
import { updateIncome } from '../../../services/budgetService';
import { toast } from 'react-toastify';

const PAY_FREQUENCY_OPTIONS = [
    { id: 'WEEKLY', label: 'Weekly', desc: 'Every week' },
    { id: 'BIWEEKLY', label: 'Bi-weekly', desc: 'Every 2 weeks' },
    { id: 'SEMIMONTHLY', label: 'Semi-monthly', desc: 'Twice a month' },
    { id: 'MONTHLY', label: 'Monthly', desc: 'Once a month' },
];

const FREQUENCY_MULTIPLIERS = {
    WEEKLY: 52 / 12,
    BIWEEKLY: 26 / 12,
    SEMIMONTHLY: 2,
    MONTHLY: 1,
};

const FREQUENCY_LABELS = {
    WEEKLY: 'weekly',
    BIWEEKLY: 'bi-weekly',
    SEMIMONTHLY: 'semi-monthly',
    MONTHLY: 'monthly',
};

export function IncomeSettings() {
    const { budgetData } = useBudget();
    const { user } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [showTooltip, setShowTooltip] = useState(false);

    // Form state
    const [payFrequency, setPayFrequency] = useState(budgetData.payFrequency || 'MONTHLY');
    const [paycheckAmount, setPaycheckAmount] = useState(budgetData.paycheckAmount?.toString() || '');
    const [manualOverride, setManualOverride] = useState(budgetData.incomeManuallyOverridden || false);
    const [manualMonthly, setManualMonthly] = useState(budgetData.income?.toString() || '');

    // Compute monthly income from paycheck and frequency
    const computedMonthly = useMemo(() => {
        const amount = parseFloat(paycheckAmount);
        if (!amount || !payFrequency) return 0;
        return Math.round(amount * FREQUENCY_MULTIPLIERS[payFrequency]);
    }, [paycheckAmount, payFrequency]);

    // Get final monthly income (either computed or manual override)
    const finalMonthly = manualOverride ? parseFloat(manualMonthly) || 0 : computedMonthly;

    // Check if values have changed
    const hasChanges = useMemo(() => {
        if (payFrequency !== (budgetData.payFrequency || 'MONTHLY')) return true;
        if (parseFloat(paycheckAmount) !== budgetData.paycheckAmount) return true;
        if (finalMonthly !== budgetData.income) return true;
        if (manualOverride !== budgetData.incomeManuallyOverridden) return true;
        return false;
    }, [payFrequency, paycheckAmount, finalMonthly, manualOverride, budgetData]);

    // Validation
    const isValid = useMemo(() => {
        if (!payFrequency) return false;
        if (!paycheckAmount || parseFloat(paycheckAmount) <= 0) return false;
        if (manualOverride && (!manualMonthly || parseFloat(manualMonthly) <= 0)) return false;
        return true;
    }, [payFrequency, paycheckAmount, manualOverride, manualMonthly]);

    const handleSave = async () => {
        if (!user || !isValid) return;

        setSaving(true);
        try {
            const result = await updateIncome(
                user.id,
                {
                    payFrequency,
                    paycheckAmount: parseFloat(paycheckAmount),
                    netIncome: finalMonthly,
                    incomeManuallyOverridden: manualOverride,
                },
                true // Recalculate budget
            );

            if (result.success) {
                toast.success('Income updated successfully!');
                setIsEditing(false);
                // Reload the page to refresh budget data
                window.location.reload();
            } else {
                throw result.error;
            }
        } catch (error) {
            console.error('Error updating income:', error);
            toast.error('Failed to update income. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        // Reset to original values
        setPayFrequency(budgetData.payFrequency || 'MONTHLY');
        setPaycheckAmount(budgetData.paycheckAmount?.toString() || '');
        setManualOverride(budgetData.incomeManuallyOverridden || false);
        setManualMonthly(budgetData.income?.toString() || '');
        setIsEditing(false);
    };

    const handleEnableManualOverride = () => {
        setManualOverride(true);
        setManualMonthly(computedMonthly.toString());
    };

    const handleResetToCalculated = () => {
        setManualOverride(false);
        setManualMonthly('');
    };

    // Get calculation formula text for tooltip
    const getCalculationText = () => {
        if (!payFrequency || !paycheckAmount) return '';
        const amount = parseFloat(paycheckAmount);
        const multiplier = FREQUENCY_MULTIPLIERS[payFrequency];
        const formula = payFrequency === 'WEEKLY' ? '52 weeks/year ÷ 12 months' :
            payFrequency === 'BIWEEKLY' ? '26 pay periods/year ÷ 12 months' :
                payFrequency === 'SEMIMONTHLY' ? '2 paychecks/month' : '1 paycheck/month';
        return `$${amount.toLocaleString()} × ${multiplier.toFixed(3)} = $${computedMonthly.toLocaleString()} (${formula})`;
    };

    if (!isEditing) {
        // Display mode
        return (
            <Card className="rounded-3xl p-6 space-y-4">
                <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl bg-stone-100">
                        <DollarSignIcon className="w-6 h-6 text-stone-600" />
                    </div>
                    <div className="flex-1">
                        <h2 className="font-medium text-stone-800">Income</h2>
                        <p className="text-sm text-stone-500">
                            ${budgetData.income?.toLocaleString() || 0}/month
                        </p>
                    </div>
                    <Button
                        variant="outline"
                        className="px-3 py-1 text-xs"
                        onClick={() => setIsEditing(true)}
                    >
                        Edit
                    </Button>
                </div>

                {budgetData.payFrequency && (
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-stone-500">Pay frequency</span>
                            <span className="font-medium text-stone-800 capitalize">
                                {FREQUENCY_LABELS[budgetData.payFrequency] || budgetData.payFrequency}
                            </span>
                        </div>
                        {budgetData.paycheckAmount > 0 && (
                            <div className="flex justify-between">
                                <span className="text-stone-500">Per paycheck</span>
                                <span className="font-medium text-stone-800">
                                    ${budgetData.paycheckAmount?.toLocaleString()}
                                </span>
                            </div>
                        )}
                        {budgetData.incomeManuallyOverridden && (
                            <div className="flex items-center gap-2 text-xs text-blue-600">
                                <Info className="w-3 h-3" />
                                <span>Using custom monthly amount</span>
                            </div>
                        )}
                    </div>
                )}
            </Card>
        );
    }

    // Edit mode
    return (
        <Card className="rounded-3xl p-6 space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-stone-800">Edit Income</h2>
                <button
                    onClick={handleCancel}
                    className="text-sm text-stone-500 hover:text-stone-700"
                >
                    Cancel
                </button>
            </div>

            {/* Pay Frequency Selector */}
            <div>
                <label className="block text-sm font-medium text-stone-700 mb-3">
                    How often do you get paid?
                </label>
                <div className="grid grid-cols-2 gap-3">
                    {PAY_FREQUENCY_OPTIONS.map((option) => {
                        const isSelected = payFrequency === option.id;
                        return (
                            <button
                                key={option.id}
                                type="button"
                                onClick={() => setPayFrequency(option.id)}
                                className={`p-3 rounded-xl border-2 transition-all flex items-center gap-3 text-left group relative ${isSelected
                                    ? 'border-stone-800 bg-stone-50'
                                    : 'border-stone-100 bg-white hover:border-stone-200'
                                    }`}
                            >
                                <div className={`p-2 rounded-lg transition-colors ${isSelected
                                    ? 'bg-stone-800 text-white'
                                    : 'bg-stone-100 text-stone-600 group-hover:bg-stone-200'
                                    }`}>
                                    <Calendar className="w-4 h-4" />
                                </div>
                                <div className="flex-1">
                                    <h3 className={`font-semibold text-sm ${isSelected ? 'text-stone-900' : 'text-stone-700'
                                        }`}>
                                        {option.label}
                                    </h3>
                                    <p className="text-xs text-stone-400">{option.desc}</p>
                                </div>
                                {isSelected && (
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 w-2 h-2 bg-stone-800 rounded-full" />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Paycheck Amount Input */}
            <div>
                <label className="block text-sm font-medium text-stone-700 mb-3">
                    Take-home per paycheck (after tax)
                </label>
                <div className="relative">
                    <div className="absolute top-1/2 -translate-y-1/2 left-3 text-stone-400">
                        <DollarSign className="w-5 h-5" />
                    </div>
                    <input
                        type="number"
                        value={paycheckAmount}
                        onChange={(e) => setPaycheckAmount(e.target.value)}
                        placeholder="0"
                        className="w-full pl-10 pr-4 py-3 text-2xl font-semibold text-center text-stone-800 bg-stone-50 rounded-xl border-2 border-transparent focus:border-stone-800 focus:bg-white outline-none transition-all placeholder:text-stone-300"
                        min="1"
                        step="0.01"
                    />
                </div>
            </div>

            {/* Computed Monthly Display */}
            {computedMonthly > 0 && !manualOverride && (
                <div>
                    <label className="block text-sm font-medium text-stone-700 mb-3">
                        Estimated monthly take-home
                    </label>
                    <div className="bg-stone-50 border border-stone-100 rounded-xl p-4 relative">
                        <div className="text-center">
                            <div className="flex items-center justify-center gap-2 mb-2">
                                <p className="text-2xl font-bold text-stone-900">
                                    ${computedMonthly.toLocaleString()}
                                </p>
                                <div className="relative">
                                    <button
                                        type="button"
                                        onMouseEnter={() => setShowTooltip(true)}
                                        onMouseLeave={() => setShowTooltip(false)}
                                        className="text-stone-400 hover:text-stone-600 transition-colors"
                                    >
                                        <Info className="w-4 h-4" />
                                    </button>
                                    {showTooltip && (
                                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-stone-900 text-white text-xs rounded-lg shadow-lg z-10">
                                            {getCalculationText()}
                                            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-stone-900" />
                                        </div>
                                    )}
                                </div>
                            </div>
                            <p className="text-xs text-stone-400 mb-2">
                                Based on {FREQUENCY_LABELS[payFrequency]} pay schedule
                            </p>
                            <button
                                type="button"
                                onClick={handleEnableManualOverride}
                                className="text-xs text-stone-600 hover:text-stone-800 font-medium inline-flex items-center gap-1 transition-colors"
                            >
                                <Edit2 className="w-3 h-3" />
                                Edit manually
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Manual Override Input */}
            {manualOverride && (
                <div>
                    <label className="block text-sm font-medium text-stone-700 mb-3">
                        Monthly income (custom)
                    </label>
                    <div className="space-y-3">
                        <div className="relative">
                            <div className="absolute top-1/2 -translate-y-1/2 left-3 text-stone-400">
                                <DollarSign className="w-5 h-5" />
                            </div>
                            <input
                                type="number"
                                value={manualMonthly}
                                onChange={(e) => setManualMonthly(e.target.value)}
                                placeholder="0"
                                className="w-full pl-10 pr-4 py-3 text-2xl font-semibold text-center text-stone-800 bg-stone-50 rounded-xl border-2 border-stone-800 focus:bg-white outline-none transition-all placeholder:text-stone-300"
                                min="1"
                                step="0.01"
                            />
                        </div>
                        <div className="flex items-center justify-between bg-blue-50 border border-blue-100 rounded-xl p-3">
                            <span className="text-sm text-blue-700 font-medium">Using custom amount</span>
                            <button
                                type="button"
                                onClick={handleResetToCalculated}
                                className="text-sm text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1 transition-colors"
                            >
                                <RotateCcw className="w-3 h-3" />
                                Reset
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Save Buttons */}
            <div className="flex gap-3 pt-4">
                <Button
                    variant="outline"
                    onClick={handleCancel}
                    className="flex-1"
                    disabled={saving}
                >
                    Cancel
                </Button>
                <Button
                    onClick={handleSave}
                    className="flex-1"
                    disabled={!isValid || !hasChanges || saving}
                >
                    {saving ? 'Saving...' : 'Save Changes'}
                </Button>
            </div>
        </Card>
    );
}
