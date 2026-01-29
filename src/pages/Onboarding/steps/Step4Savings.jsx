import React from 'react';
import { Button } from '../../../components/ui/Button';

const SAVINGS_STYLES = [
    { id: 'LIGHT', label: 'min 5%', percent: 'Light', desc: 'Flexible caps' },
    { id: 'MEDIUM', label: 'min 10%', percent: 'Medium', desc: 'Balanced caps' },
    { id: 'AGGRESSIVE', label: 'min 20%', percent: 'Aggressive', desc: 'Tighter caps' },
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

export function Step4Savings({ data, onUpdate, onNext }) {
    const disposable = Math.max(data.netIncome - data.fixedExpensesTotal, 0);
    const { estimatedSavings } = computeEstimate({
        disposable,
        householdSize: data.householdSize,
        savingsStyle: data.savingsStyle,
    });

    const currentAmount = data.customSavingsAmount ?? estimatedSavings;
    const annualTarget = Math.round(currentAmount * 12);

    return (
        <div className="space-y-8 animate-fadeInUp pb-24">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-stone-800 font-display">Savings Style</h2>
                <p className="text-stone-500 mt-2">How fast do you want to save?</p>
            </div>

            <div className="grid grid-cols-3 gap-2">
                {SAVINGS_STYLES.map((style) => {
                    const isSelected = data.savingsStyle === style.id;
                    return (
                        <button
                            key={style.id}
                            onClick={() => onUpdate({ ...data, savingsStyle: style.id, customSavingsAmount: null })}
                            className={`flex flex-col items-center p-3 rounded-xl border transition-all ${isSelected
                                ? 'border-stone-800 bg-stone-800 text-white shadow-lg'
                                : 'border-stone-200 bg-white text-stone-500'
                                }`}
                        >
                            <span className="text-sm font-semibold mb-1">{style.label}</span>
                            <span className={`text-2xl font-bold ${isSelected ? 'text-white' : 'text-stone-800'}`}>{style.percent}</span>
                            <span className="text-[10px] opacity-80">{style.desc}</span>
                        </button>
                    );
                })}
            </div>

            <div className="bg-stone-50 rounded-2xl p-6 text-center border border-stone-100 space-y-2">
                <div>
                    <p className="text-sm text-stone-500 mb-2">Monthly Target</p>
                    <div className="flex items-center justify-center gap-1 mb-2">
                        <span className="text-4xl font-bold text-stone-800">${currentAmount}</span>
                    </div>
                    <p className="text-xs text-stone-400">
                        {data.netIncome > 0 ? Math.round((currentAmount / data.netIncome) * 100) : 0}% of your income
                    </p>
                </div>

                <div className="pt-4 border-t border-stone-200/60">
                    <p className="text-sm text-stone-500 mb-2">Estimated yearly target</p>
                    <p className="text-2xl font-semibold text-stone-800">${annualTarget.toLocaleString()}</p>
                </div>
            </div>

            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-md border-t border-stone-200 safe-bottom">
                <Button
                    onClick={onNext}
                    className="w-full py-4"
                >
                    Continue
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
