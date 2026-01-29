import { describe, it, expect } from 'vitest';
import { computeBudget } from './budgetLogic';

describe('computeBudget Logic', () => {

    it('returns zero allocations and warning when disposable <= 0', () => {
        const result = computeBudget({
            income: 2000,
            fixedExpenses: 2500,
            householdSize: 'JUST_ME',
            savingsStyle: 'LIGHT'
        });

        expect(result.savings).toBe(0);
        expect(result.allocations.groceries).toBe(0);
        expect(result.allocations.food_delivery).toBe(0);
        expect(result.allocations.shopping).toBe(0);
        expect(result.allocations.fun).toBe(0);
        expect(result.allocations.transport).toBe(0);
        expect(result.warnings).toContain('Fixed expenses exceed or match income.');
    });

    it('computes cap-first allocations and savings for JUST_ME + MEDIUM', () => {
        // Income 10000, Fixed 5500 => Disposable 4500
        // Effective caps: groceries 570, food_delivery 240, shopping 320, fun 320, transport 333
        const result = computeBudget({
            income: 10000,
            fixedExpenses: 5500,
            householdSize: 'JUST_ME',
            savingsStyle: 'MEDIUM'
        });

        expect(result.allocations.groceries).toBe(570);
        expect(result.allocations.food_delivery).toBe(240);
        expect(result.allocations.shopping).toBe(320);
        expect(result.allocations.fun).toBe(320);
        expect(result.allocations.transport).toBe(333);
        expect(result.savings).toBe(2717);
        expect(result.warnings).toHaveLength(0);
    });

    it('computes cap-first allocations and savings for JUST_ME + AGGRESSIVE', () => {
        // Income 10000, Fixed 5500 => Disposable 4500
        // Effective caps: groceries 540, food_delivery 150, shopping 200, fun 200, transport 315
        const result = computeBudget({
            income: 10000,
            fixedExpenses: 5500,
            householdSize: 'JUST_ME',
            savingsStyle: 'AGGRESSIVE'
        });

        expect(result.allocations.groceries).toBe(540);
        expect(result.allocations.food_delivery).toBe(150);
        expect(result.allocations.shopping).toBe(200);
        expect(result.allocations.fun).toBe(200);
        expect(result.allocations.transport).toBe(315);
        expect(result.savings).toBe(3095);
        expect(result.warnings).toHaveLength(0);
    });

    it('applies custom savings override and reduces allocations to match spendable', () => {
        // Income 5000, Fixed 3000 => Disposable 2000
        // Custom savings = 1500 => Spendable 500
        const result = computeBudget({
            income: 5000,
            fixedExpenses: 3000,
            householdSize: 'JUST_ME',
            savingsStyle: 'MEDIUM',
            customSavingsAmount: 1500
        });

        expect(result.savings).toBe(1500);
        const totalAllocations = Object.values(result.allocations).reduce((t, v) => t + v, 0);
        expect(totalAllocations).toBe(500);
        expect(result.warnings).toContain('We adjusted category limits to match your custom savings.');
    });
});
