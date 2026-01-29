# Budget & Recommendation Logic (Local Reference)

This doc explains how savings recommendations, category spend recommendations, and emergency fund targets are computed in the current codebase. It is intended as a quick, local reference for reviewers and future updates.

Sources of truth:
- `src/services/budgetLogic.js` (core budget computation)
- `src/services/budgetService.js` (onboarding persistence + category + savings goals creation)
- `src/services/emergencyService.js` (post-onboarding emergency settings)
- `src/pages/Onboarding/steps/Step4Savings.jsx` (UI savings style estimate)
- `src/pages/Onboarding/steps/Step5EmergencyGoals.jsx` (UI emergency + goal allocations)

---

## Inputs (Budget Engine)

From the budget profile:
- `income` (net monthly income)
- `fixedExpenses` (sum of fixed expenses)
- `householdSize` (`JUST_ME` | `TWO_PEOPLE` | `FAMILY_3_PLUS`)
- `savingsStyle` (`LIGHT` | `MEDIUM` | `AGGRESSIVE`)
- `customSavingsAmount` (optional override, monthly)

---

## Core Algorithm (CAP-FIRST)

Location: `src/services/budgetLogic.js`

1) Disposable income
```
disposable = max(income - fixedExpenses, 0)
```
If disposable is `0` or less:
- savings = 0
- all category allocations = 0
- overflow = 0
- warnings include: "Fixed expenses exceed or match income."

2) Base caps by household size
(see table below)

3) Apply savings style multipliers to caps
Multipliers are applied per category and rounded:
```
effectiveCap[category] = round(baseCap[householdSize][category] * multiplier[style][category])
```

4) Initial allocations
```
allocations = effective caps
savings = disposable - sum(allocations)
```

5) Minimum savings floor (no custom override)
If savings is below the floor for the selected style, reduce categories in this order until savings meets the floor:
```
fun -> shopping -> food_delivery -> transport -> groceries
```
Floor rates:
- LIGHT = 5% of disposable
- MEDIUM = 10% of disposable
- AGGRESSIVE = 20% of disposable

When reductions occur, add warning:
- "We adjusted category limits to meet your savings target."

6) Custom savings override
If `customSavingsAmount` is provided:
- `savings = clamp(custom, 0, disposable)`
- `spendable = disposable - savings`
- start from effective caps and reduce in the same order if total exceeds spendable
- warning if reductions occur:
  - "We adjusted category limits to match your custom savings."

7) Overflow
Not used in cap-first (returned as `0` for compatibility).

Outputs:
```
{
  savings,
  allocations,
  warnings,
  meta: { model: "cap-first", version: 1 }
}
```

---

## Household Caps (per category, monthly)

Location: `src/services/budgetLogic.js` (HOUSEHOLD_CAPS)

JUST_ME:
- groceries: 600
- food_delivery: 300
- shopping: 400
- fun: 400
- transport: 350

TWO_PEOPLE:
- groceries: 900
- food_delivery: 450
- shopping: 600
- fun: 600
- transport: 500

FAMILY_3_PLUS:
- groceries: 1300
- food_delivery: 650
- shopping: 800
- fun: 800
- transport: 700

---

## Savings Style Multipliers

Location: `src/services/budgetLogic.js` (SAVINGS_STYLE_MULTIPLIERS)

LIGHT:
- groceries 1.00
- transport 1.00
- food_delivery 1.00
- shopping 1.00
- fun 1.00

MEDIUM:
- groceries 0.95
- transport 0.95
- food_delivery 0.80
- shopping 0.80
- fun 0.80

AGGRESSIVE:
- groceries 0.90
- transport 0.90
- food_delivery 0.50
- shopping 0.50
- fun 0.50

---

## Onboarding Flow (Savings + Emergency)

Steps:
- Step 4: Savings Style (monthly + annual target estimate)
  - `src/pages/Onboarding/steps/Step4Savings.jsx`
- Step 5: Emergency Fund status + goals/allocations
  - `src/pages/Onboarding/steps/Step5EmergencyGoals.jsx`

Emergency status values:
- `NONE`
- `LESS_THAN_1_MONTH`
- `ONE_TO_THREE_MONTHS`
- `FOUR_PLUS_MONTHS` (considered complete)

Goal selection rules:
- If emergency not complete: Emergency fund is the only active goal (100%).
- If emergency complete: user selects up to 2 additional goals (TRAVEL, GENERAL, INVESTING, CUSTOM).
- Allocation sliders appear only when emergency is complete and goals selected.
- Allocations must total 100%; INVESTING is capped at 70%.

---

## Emergency Fund Target (ESSENTIAL baseline)

Location:
- `src/services/budgetService.js` (onboarding seed)
- `src/services/emergencyService.js` (post-onboarding changes)
- `src/pages/Onboarding/steps/Step5EmergencyGoals.jsx` (UI estimate)
- `src/pages/Settings/EmergencySettingsPage.jsx` (UI display)

Formula:
```
essential_monthly_baseline = fixed_expenses_total + groceries_limit + transport_limit
emergency_target = essential_monthly_baseline * emergency_months
```
Notes:
- Only groceries + transport categories are included.
- Missing groceries/transport category rows are treated as 0 (warning logged).

---

## Savings Goals Persistence

Location: `src/services/budgetService.js`

On onboarding save:
- `budgets` is upserted with:
  - `savings_monthly_target = computed.savings`
  - `savings_target = computed.savings * 12`
  - `emergency_months` (default 4)
  - `saved_allocations_json` (snapshot if emergency complete)
- Categories are deleted and recreated from computed allocations.
- Savings goals are deleted and recreated:
  - `EMERGENCY_FUND` always exists, `priority_order = 1`.
  - If emergency not complete: emergency allocation = 100; no other goals created.
  - If emergency complete: additional goals created with chosen allocations.

---

## Post-Onboarding Emergency Settings

Location: `src/services/emergencyService.js`

When emergency months change:
- Target is recomputed using essential baseline.
- If change makes emergency incomplete:
  - Emergency allocation forced to 100%
  - Other goals set to 0/inactive
  - Snapshot saved in `budgets.saved_allocations_json`
- If change makes emergency complete again:
  - Restore allocations from snapshot, or default split if snapshot missing.

---

## UI Estimates (Display Only)

- Savings style estimate (Step 4) uses the cap-first model.
- Emergency target estimate (Step 5) uses essential baseline.
- Backend remains source of truth for persistence.

---

## Quick Examples (mental checks)

- Disposable <= 0:
  - savings = 0, all categories = 0, warning present

- Emergency baseline (fixed=5500, groceries=450, transport=200, months=4):
  - baseline = 6150, target = 24600

- If emergency complete and months increase to make it incomplete:
  - emergency allocation forced to 100%, other goals disabled
