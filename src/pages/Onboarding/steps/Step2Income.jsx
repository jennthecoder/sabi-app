import React, { useState, useMemo, useEffect } from 'react';
import { DollarSign, Calendar, Edit2, RotateCcw, Info } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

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

export function Step2Income({ value, onChange, onNext }) {
    // Initialize state from value prop if it exists
    const [payFrequency, setPayFrequency] = useState(value?.payFrequency || '');
    const [paycheckAmount, setPaycheckAmount] = useState(value?.paycheckAmount?.toString() || '');
    const [manualOverride, setManualOverride] = useState(value?.incomeManuallyOverridden || false);
    const [manualMonthly, setManualMonthly] = useState(value?.netIncome?.toString() || '');
    const [showTooltip, setShowTooltip] = useState(false);

    // Compute monthly income from paycheck and frequency
    const computedMonthly = useMemo(() => {
        const amount = parseFloat(paycheckAmount);
        if (!amount || !payFrequency) return 0;
        return Math.round(amount * FREQUENCY_MULTIPLIERS[payFrequency]);
    }, [paycheckAmount, payFrequency]);

    // Get final monthly income (either computed or manual override)
    const finalMonthly = manualOverride ? parseFloat(manualMonthly) || 0 : computedMonthly;

    // Update parent whenever values change
    useEffect(() => {
        onChange({
            netIncome: finalMonthly,
            payFrequency,
            paycheckAmount: parseFloat(paycheckAmount) || 0,
            incomeManuallyOverridden: manualOverride,
        });
    }, [finalMonthly, payFrequency, paycheckAmount, manualOverride]);

    // Validation - check if all required fields are filled
    const isValid = useMemo(() => {
        if (!payFrequency) return false;
        if (!paycheckAmount || parseFloat(paycheckAmount) <= 0) return false;
        if (manualOverride && (!manualMonthly || parseFloat(manualMonthly) <= 0)) return false;
        return true;
    }, [payFrequency, paycheckAmount, manualOverride, manualMonthly]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isValid) onNext();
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

    return (
        <div className="space-y-6 animate-fadeInUp">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-stone-800 font-display">Monthly Income</h2>
                <p className="text-stone-500 mt-2">Let's calculate your monthly take-home</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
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
                                    className={`p-4 rounded-xl border-2 transition-all flex items-center gap-3 text-left group relative ${isSelected
                                        ? 'border-stone-800 bg-stone-50'
                                        : 'border-stone-100 bg-white hover:border-stone-200'
                                        }`}
                                >
                                    <div className={`p-2 rounded-lg transition-colors ${isSelected
                                        ? 'bg-stone-800 text-white'
                                        : 'bg-stone-100 text-stone-600 group-hover:bg-stone-200'
                                        }`}>
                                        <Calendar className="w-5 h-5" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className={`font-semibold text-base ${isSelected ? 'text-stone-900' : 'text-stone-700'
                                            }`}>
                                            {option.label}
                                        </h3>
                                        <p className="text-xs text-stone-400">{option.desc}</p>
                                    </div>
                                    {isSelected && (
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-stone-800 rounded-full" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Paycheck Amount Input */}
                {payFrequency && (
                    <div className="animate-fadeInUp">
                        <label className="block text-sm font-medium text-stone-700 mb-3">
                            Take-home per paycheck (after tax)
                        </label>
                        <div className="relative">
                            <div className="absolute top-1/2 -translate-y-1/2 left-4 text-stone-400">
                                <DollarSign className="w-6 h-6" />
                            </div>
                            <input
                                type="number"
                                value={paycheckAmount}
                                onChange={(e) => setPaycheckAmount(e.target.value)}
                                placeholder="0"
                                className="w-full pl-12 pr-4 py-6 text-4xl font-semibold text-center text-stone-800 bg-stone-50 rounded-2xl border-2 border-transparent focus:border-stone-800 focus:bg-white outline-none transition-all placeholder:text-stone-300"
                                autoFocus
                                required
                                min="1"
                                step="0.01"
                            />
                        </div>
                    </div>
                )}

                {/* Computed Monthly Display */}
                {computedMonthly > 0 && !manualOverride && (
                    <div className="animate-fadeInUp">
                        <label className="block text-sm font-medium text-stone-700 mb-3">
                            Estimated monthly take-home
                        </label>
                        <div className="bg-stone-50 border border-stone-100 rounded-xl p-6 relative">
                            <div className="text-center">
                                <div className="flex items-center justify-center gap-2 mb-2">
                                    <p className="text-4xl font-bold text-stone-900">
                                        ${computedMonthly.toLocaleString()}
                                    </p>
                                    <div className="relative">
                                        <button
                                            type="button"
                                            onMouseEnter={() => setShowTooltip(true)}
                                            onMouseLeave={() => setShowTooltip(false)}
                                            className="text-stone-400 hover:text-stone-600 transition-colors"
                                        >
                                            <Info className="w-5 h-5" />
                                        </button>
                                        {showTooltip && (
                                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-stone-900 text-white text-xs rounded-lg shadow-lg z-10">
                                                {getCalculationText()}
                                                <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-stone-900" />
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <p className="text-xs text-stone-400 mb-3">
                                    Based on {FREQUENCY_LABELS[payFrequency]} pay schedule
                                </p>
                                <button
                                    type="button"
                                    onClick={handleEnableManualOverride}
                                    className="text-sm text-stone-600 hover:text-stone-800 font-medium inline-flex items-center gap-1 transition-colors"
                                >
                                    <Edit2 className="w-4 h-4" />
                                    Edit manually
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Manual Override Input */}
                {manualOverride && (
                    <div className="animate-fadeInUp">
                        <label className="block text-sm font-medium text-stone-700 mb-3">
                            Monthly income (custom)
                        </label>
                        <div className="space-y-3">
                            <div className="relative">
                                <div className="absolute top-1/2 -translate-y-1/2 left-4 text-stone-400">
                                    <DollarSign className="w-6 h-6" />
                                </div>
                                <input
                                    type="number"
                                    value={manualMonthly}
                                    onChange={(e) => setManualMonthly(e.target.value)}
                                    placeholder="0"
                                    className="w-full pl-12 pr-4 py-6 text-4xl font-semibold text-center text-stone-800 bg-stone-50 rounded-2xl border-2 border-stone-800 focus:bg-white outline-none transition-all placeholder:text-stone-300"
                                    required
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
                                    <RotateCcw className="w-4 h-4" />
                                    Reset to calculated
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Tip */}
                <div className="p-4 bg-blue-50 rounded-xl text-blue-700 text-sm">
                    <p><strong>Tip:</strong> Include salary, freelance work, and any other regular income sources.</p>
                </div>

                {/* Continue Button */}
                <Button
                    type="submit"
                    disabled={!isValid}
                    className="w-full py-4"
                >
                    Continue
                </Button>
            </form>
        </div>
    );
}
