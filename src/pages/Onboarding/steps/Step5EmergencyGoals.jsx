import React from 'react';
import { Plane, Sparkles, TrendingUp, PiggyBank, Briefcase } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

const EMERGENCY_STATUS_OPTIONS = [
    { id: 'NONE', label: 'No fund yet', desc: 'Starting from $0' },
    { id: 'LESS_THAN_1_MONTH', label: '< 1 month', desc: 'Early progress' },
    { id: 'ONE_TO_THREE_MONTHS', label: '1–3 months', desc: 'Building momentum' },
    { id: 'FOUR_PLUS_MONTHS', label: '4+ months', desc: 'Fund complete' },
];

const ADDITIONAL_GOALS = [
    { type: 'TRAVEL', label: 'Travel & Fun', icon: Plane, desc: 'Dream trip' },
    { type: 'GENERAL', label: 'General Savings', icon: Sparkles, desc: 'Wealth building' },
    { type: 'INVESTING', label: 'Investing', icon: TrendingUp, desc: 'Tracking only (V1)' },
    { type: 'CUSTOM', label: 'Custom Goal', icon: Briefcase, desc: 'Name your goal' },
];

const HOUSEHOLD_CAPS = {
    JUST_ME: {
        groceries: 600,
        food_delivery: 300,
        shopping: 400,
        fun: 400,
        transport: 350
    },
    TWO_PEOPLE: {
        groceries: 900,
        food_delivery: 450,
        shopping: 600,
        fun: 600,
        transport: 500
    },
    FAMILY_3_PLUS: {
        groceries: 1300,
        food_delivery: 650,
        shopping: 800,
        fun: 800,
        transport: 700
    }
};

const STYLE_MULTIPLIERS = {
    LIGHT: {
        groceries: 1.0,
        food_delivery: 1.0,
        shopping: 1.0,
        fun: 1.0,
        transport: 1.0
    },
    MEDIUM: {
        groceries: 0.95,
        food_delivery: 0.80,
        shopping: 0.80,
        fun: 0.80,
        transport: 0.95
    },
    AGGRESSIVE: {
        groceries: 0.90,
        food_delivery: 0.50,
        shopping: 0.50,
        fun: 0.50,
        transport: 0.90
    }
};

const MIN_SAVINGS_RATES = {
    LIGHT: 0.05,
    MEDIUM: 0.10,
    AGGRESSIVE: 0.20
};

const CATEGORY_KEYS = ['groceries', 'food_delivery', 'shopping', 'fun', 'transport'];
const REDUCTION_ORDER = ['fun', 'shopping', 'food_delivery', 'transport', 'groceries'];

export function Step5EmergencyGoals({ data, onUpdate, onNext }) {
    const disposable = Math.max(data.netIncome - data.fixedExpensesTotal, 0);
    const { estimatedSavings, estimatedAllocations } = computeEstimate({
        disposable,
        householdSize: data.householdSize,
        savingsStyle: data.savingsStyle,
    });

    const currentAmount = data.customSavingsAmount ?? estimatedSavings;
    const monthlyEssentialBaseline = data.fixedExpensesTotal +
        (Number(estimatedAllocations.groceries) || 0) +
        (Number(estimatedAllocations.transport) || 0);
    const emergencyTarget = Math.round(monthlyEssentialBaseline * (data.emergencyMonths || 4));
    const emergencyComplete = data.emergencyStatus === 'FOUR_PLUS_MONTHS';
    const selectedGoals = data.selectedGoals || [];

    const ensureAllocations = (nextSelectedGoals) => {
        if (nextSelectedGoals.length === 0) return {};
        if (nextSelectedGoals.length === 1) return { [nextSelectedGoals[0].type]: 100 };

        const hasInvesting = nextSelectedGoals.some((goal) => goal.type === 'INVESTING');
        const base = hasInvesting ? 50 : 50;
        return {
            [nextSelectedGoals[0].type]: base,
            [nextSelectedGoals[1].type]: 100 - base,
        };
    };

    const handleEmergencyStatus = (status) => {
        const updates = { emergencyStatus: status };
        if (status !== 'FOUR_PLUS_MONTHS') {
            updates.selectedGoals = [];
            updates.goalAllocations = {};
            updates.customGoalName = '';
        }
        onUpdate({ ...data, ...updates });
    };

    const toggleGoal = (goal) => {
        const exists = selectedGoals.find((g) => g.type === goal.type);
        let nextSelected = selectedGoals;

        if (exists) {
            nextSelected = selectedGoals.filter((g) => g.type !== goal.type);
        } else {
            if (selectedGoals.length >= 2) return;
            nextSelected = [...selectedGoals, { type: goal.type, name: goal.type === 'CUSTOM' ? data.customGoalName : goal.label }];
        }

        onUpdate({
            ...data,
            selectedGoals: nextSelected,
            goalAllocations: ensureAllocations(nextSelected),
        });
    };

    const handleCustomName = (value) => {
        const nextGoals = selectedGoals.map((goal) =>
            goal.type === 'CUSTOM' ? { ...goal, name: value } : goal
        );
        onUpdate({ ...data, customGoalName: value, selectedGoals: nextGoals });
    };

    const updateAllocation = (type, value) => {
        if (selectedGoals.length !== 2) return;

        const otherGoal = selectedGoals.find((goal) => goal.type !== type);
        if (!otherGoal) return;

        let adjustedValue = Math.max(0, Math.min(100, Math.round(value)));
        let otherValue = 100 - adjustedValue;

        if (type === 'INVESTING') {
            adjustedValue = Math.min(adjustedValue, 70);
            otherValue = 100 - adjustedValue;
        } else if (otherGoal.type === 'INVESTING' && otherValue > 70) {
            otherValue = 70;
            adjustedValue = 30;
        }

        onUpdate({
            ...data,
            goalAllocations: {
                [type]: adjustedValue,
                [otherGoal.type]: otherValue,
            },
        });
    };

    const allocationTotal = Object.values(data.goalAllocations || {}).reduce((sum, val) => sum + (Number(val) || 0), 0);
    const investingAllocation = data.goalAllocations?.INVESTING ?? 0;
    const customGoalSelected = selectedGoals.some((goal) => goal.type === 'CUSTOM');
    const customNameValid = !customGoalSelected || Boolean((data.customGoalName || '').trim());
    const goalsValid = !emergencyComplete || (selectedGoals.length > 0 && allocationTotal === 100 && investingAllocation <= 70 && customNameValid);
    const canContinue = Boolean(data.emergencyStatus) && goalsValid;

    return (
        <div className="space-y-8 animate-fadeInUp pb-24">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-stone-800 font-display">Emergency Fund</h2>
                <p className="text-stone-500 mt-2">Do you already have an emergency fund?</p>
            </div>

            <div className="grid grid-cols-1 gap-3">
                {EMERGENCY_STATUS_OPTIONS.map((option) => {
                    const isSelected = data.emergencyStatus === option.id;
                    return (
                        <button
                            key={option.id}
                            onClick={() => handleEmergencyStatus(option.id)}
                            className={`p-4 rounded-xl border flex items-center gap-4 transition-all ${isSelected
                                ? 'border-stone-800 bg-stone-50'
                                : 'border-stone-200 bg-white'
                                }`}
                        >
                            <div className={`p-2 rounded-lg ${isSelected ? 'bg-stone-800 text-white' : 'bg-stone-100 text-stone-500'}`}>
                                <PiggyBank className="w-5 h-5" />
                            </div>
                            <div className="text-left">
                                <p className={`font-semibold ${isSelected ? 'text-stone-900' : 'text-stone-700'}`}>{option.label}</p>
                                <p className="text-xs text-stone-500 mt-1">{option.desc}</p>
                            </div>
                        </button>
                    );
                })}
            </div>

            <div className="bg-stone-50 rounded-2xl p-6 text-center border border-stone-100">
                <p className="text-sm text-stone-500 mb-2">Estimated emergency target (4 months)</p>
                <div className="flex items-center justify-center gap-1 mb-2">
                    <span className="text-3xl font-bold text-stone-800">${emergencyTarget}</span>
                </div>
                <p className="text-xs text-stone-400">
                    Based on ${monthlyEssentialBaseline.toLocaleString()} essential expenses
                </p>
            </div>

            {emergencyComplete && (
                <div className="space-y-4">
                    <div className="text-center pt-2">
                        <h2 className="text-xl font-bold text-stone-800 font-display">Pick your goals</h2>
                        <p className="text-stone-500 mt-1">Select up to 2 goals</p>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                        {ADDITIONAL_GOALS.map((goal) => {
                            const Icon = goal.icon;
                            const isSelected = selectedGoals.some((g) => g.type === goal.type);
                            const disabled = !isSelected && selectedGoals.length >= 2;
                            return (
                                <button
                                    key={goal.type}
                                    onClick={() => toggleGoal(goal)}
                                    disabled={disabled}
                                    className={`p-4 rounded-xl border flex items-center gap-4 transition-all ${isSelected
                                        ? 'border-stone-800 bg-stone-50'
                                        : 'border-stone-200 bg-white'
                                        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    <div className={`p-2 rounded-lg ${isSelected ? 'bg-stone-800 text-white' : 'bg-stone-100 text-stone-500'}`}>
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <div className="text-left">
                                        <p className={`font-semibold ${isSelected ? 'text-stone-900' : 'text-stone-700'}`}>{goal.label}</p>
                                        <p className="text-xs text-stone-500 mt-1">{goal.desc}</p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {customGoalSelected && (
                        <div className="bg-white border border-stone-200 rounded-2xl p-4">
                            <label className="block text-sm font-medium text-stone-700 mb-2">Custom goal name</label>
                            <input
                                type="text"
                                value={data.customGoalName}
                                onChange={(e) => handleCustomName(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl bg-stone-50 border-0 ring-1 ring-stone-200 focus:ring-2 focus:ring-stone-800 focus:bg-white transition-all outline-none placeholder:text-stone-400"
                                placeholder="e.g., Home upgrade"
                            />
                        </div>
                    )}

                    {selectedGoals.length > 0 && (
                        <div className="bg-white border border-stone-200 rounded-2xl p-4 space-y-4">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-stone-700">Allocation</p>
                                <p className="text-xs text-stone-500">{allocationTotal}% total</p>
                            </div>

                            {selectedGoals.map((goal) => {
                                const allocation = data.goalAllocations?.[goal.type] ?? (selectedGoals.length === 1 ? 100 : 50);
                                const amount = Math.round(currentAmount * (allocation / 100));
                                const isLocked = selectedGoals.length === 1;
                                return (
                                    <div key={goal.type} className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-stone-700">
                                                {goal.name || goal.type}
                                            </span>
                                            <span className="text-sm font-medium text-stone-800">{allocation}%</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="range"
                                                min="0"
                                                max="100"
                                                step="1"
                                                disabled={isLocked}
                                                value={allocation}
                                                onChange={(e) => updateAllocation(goal.type, Number(e.target.value))}
                                                className="w-full accent-stone-800"
                                            />
                                            <span className="text-xs text-stone-500 w-16 text-right">${amount}</span>
                                        </div>
                                        {goal.type === 'INVESTING' && (
                                            <p className="text-[11px] text-stone-400">Investing is tracking only in V1 (max 70%).</p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-md border-t border-stone-200 safe-bottom">
                <Button
                    onClick={onNext}
                    disabled={!canContinue}
                    className="w-full py-4"
                >
                    Review Plan
                </Button>
            </div>
        </div>
    );
}

function computeEstimate({ disposable, householdSize, savingsStyle }) {
    if (disposable <= 0) {
        return { estimatedSavings: 0, estimatedAllocations: {} };
    }

    const caps = HOUSEHOLD_CAPS[householdSize] || HOUSEHOLD_CAPS.JUST_ME;
    const multipliers = STYLE_MULTIPLIERS[savingsStyle] || STYLE_MULTIPLIERS.LIGHT;

    const allocations = {};
    CATEGORY_KEYS.forEach((cat) => {
        const baseCap = caps[cat] ?? 0;
        const multiplier = multipliers[cat] ?? 1.0;
        allocations[cat] = Math.round(baseCap * multiplier);
    });

    let savings = disposable - sumAllocations(allocations);

    const minRate = MIN_SAVINGS_RATES[savingsStyle] ?? MIN_SAVINGS_RATES.LIGHT;
    const minSavings = Math.round(disposable * minRate);
    if (savings < minSavings) {
        const targetSpendable = Math.max(disposable - minSavings, 0);
        const adjusted = reduceAllocationsToTarget(allocations, targetSpendable);
        savings = disposable - sumAllocations(adjusted);
        return { estimatedSavings: Math.max(savings, 0), estimatedAllocations: adjusted };
    }

    return { estimatedSavings: Math.max(savings, 0), estimatedAllocations: allocations };
}

function sumAllocations(allocations) {
    return Object.values(allocations).reduce((total, value) => total + value, 0);
}

function reduceAllocationsToTarget(allocations, targetTotal) {
    const adjusted = { ...allocations };
    let total = sumAllocations(adjusted);

    if (total <= targetTotal) return adjusted;

    REDUCTION_ORDER.forEach((cat) => {
        if (total <= targetTotal) return;
        const available = adjusted[cat] ?? 0;
        const reduction = Math.min(available, total - targetTotal);
        if (reduction > 0) {
            adjusted[cat] = available - reduction;
            total -= reduction;
        }
    });

    return adjusted;
}
