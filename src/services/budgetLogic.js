// s../services/budgetLogic.js

/*
Light: confortable with flexibility
Medium: balanced approach
Aggressive: prioritizes savings, tighter spending limits
*/

// LIFESTYLE CAPS
export const HOUSEHOLD_CAPS = {
  JUST_ME: {
    groceries: 450,
    food_delivery: 150,
    shopping: 300,
    fun: 300,
    transport: 200
  },
  TWO_PEOPLE: {
    groceries: 720,
    food_delivery: 240,
    shopping: 450,
    fun: 450,
    transport: 350
  },
  FAMILY_3_PLUS: {
    groceries: 1050,
    food_delivery: 400,
    shopping: 650,
    fun: 650,
    transport: 550
  }
};

//DISCIPLINE LEVERS
export const SAVINGS_STYLE_MULTIPLIERS = {
    LIGHT: {
        groceries: 1.0,
        food_delivery: 1.0,
        shopping: 1.0,
        fun: 1.0,
        transport: 1.0
    },
    MEDIUM: {
        groceries: 0.90,
        food_delivery: 0.70,
        shopping: 0.70,
        fun: 0.70,
        transport: 0.90
    },
    AGGRESSIVE: {
        groceries: 0.85,
        food_delivery: 0.40,
        shopping: 0.40,
        fun: 0.40,
        transport: 0.80
    }
};

//safety nets
export const MIN_SAVINGS_RATES = {
    LIGHT: 0.05,
    MEDIUM: 0.10,
    AGGRESSIVE: 0.20
};

const CATEGORY_KEYS = ['groceries', 'food_delivery', 'shopping', 'fun', 'transport'];
const REDUCTION_ORDER = ['fun', 'shopping', 'food_delivery', 'transport', 'groceries'];
const MIN_SPENDABLE_FLOOR = 500;

/**
 * Computes the full budget breakdown based on user profile.
 *
 * @param {Object} input
 * @param {number} input.income - Net monthly income
 * @param {number} input.fixedExpenses - Sum of fixed expenses
 * @param {string} input.householdSize - 'JUST_ME' | 'TWO_PEOPLE' | 'FAMILY_3_PLUS'
 * @param {string} input.savingsStyle - 'LIGHT' | 'MEDIUM' | 'AGGRESSIVE'
 * @param {number} [input.customSavingsAmount] - Optional user override
 * @returns {Object} { savings, allocations, warnings, meta }
 */
export function computeBudget({ income, fixedExpenses, householdSize, savingsStyle, customSavingsAmount }) {
    const warnings = [];

    // 1. Calculate Disposable Income
    const disposable = Math.max(income - fixedExpenses, 0);

    if (disposable <= 0) {
        warnings.push('Fixed expenses exceed or match income.');
        return {
            savings: 0,
            allocations: {
                groceries: 0, food_delivery: 0, shopping: 0, fun: 0, transport: 0
            },
            warnings,
            meta: { model: 'cap-first', version: 1 }
        };
    }

    const caps = HOUSEHOLD_CAPS[householdSize] || HOUSEHOLD_CAPS.JUST_ME;
    const multipliers = SAVINGS_STYLE_MULTIPLIERS[savingsStyle] || SAVINGS_STYLE_MULTIPLIERS.LIGHT;

    // 2. Compute effective caps based on savings style
    const allocations = {};
    CATEGORY_KEYS.forEach((cat) => {
        const baseCap = caps[cat] ?? 0;
        const multiplier = multipliers[cat] ?? 1.0;
        allocations[cat] = Math.round(baseCap * multiplier);
    });

    // 3. Custom savings override (if present)
    if (customSavingsAmount !== undefined && customSavingsAmount !== null) {
        const savings = Math.min(Math.max(Number(customSavingsAmount), 0), disposable);
        const spendable = Math.max(disposable - savings, 0);

        const adjusted = reduceAllocationsToTarget(allocations, spendable);
        if (adjusted.didReduce) {
            warnings.push('We adjusted category limits to match your custom savings.');
        }

        // Optional livability warning (no forced adjustment)
        if (savingsStyle === 'AGGRESSIVE' && spendable < MIN_SPENDABLE_FLOOR) {
            warnings.push('Spendable is below the livability floor.');
        }

        return {
            savings,
            allocations: adjusted.allocations,
            warnings,
            meta: { model: 'cap-first', version: 1 }
        };
    }

    // 4. Savings is the remainder
    let savings = disposable - sumAllocations(allocations);

    // 5. Enforce minimum savings floor by reducing categories in order
    const minRate = MIN_SAVINGS_RATES[savingsStyle] ?? MIN_SAVINGS_RATES.LIGHT;
    const minSavings = Math.round(disposable * minRate);

    if (savings < minSavings) {
        const targetSpendable = Math.max(disposable - minSavings, 0);
        const adjusted = reduceAllocationsToTarget(allocations, targetSpendable);
        savings = disposable - sumAllocations(adjusted.allocations);
        if (adjusted.didReduce) {
            warnings.push('We adjusted category limits to meet your savings target.');
        }
    }

    return {
        savings,
        allocations,
        warnings,
        meta: { model: 'cap-first', version: 1 }
    };
}

function sumAllocations(allocations) {
    return Object.values(allocations).reduce((total, value) => total + value, 0);
}

function reduceAllocationsToTarget(allocations, targetTotal) {
    const adjusted = { ...allocations };
    let total = sumAllocations(adjusted);
    let didReduce = false;

    if (total <= targetTotal) {
        return { allocations: adjusted, didReduce };
    }

    REDUCTION_ORDER.forEach((cat) => {
        if (total <= targetTotal) return;
        const available = adjusted[cat] ?? 0;
        const reduction = Math.min(available, total - targetTotal);
        if (reduction > 0) {
            adjusted[cat] = available - reduction;
            total -= reduction;
            didReduce = true;
        }
    });

    return { allocations: adjusted, didReduce };
}
