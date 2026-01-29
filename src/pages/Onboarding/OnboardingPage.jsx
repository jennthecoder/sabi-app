import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ChevronLeft } from 'lucide-react';

// Steps
import { Step0Household } from './steps/Step0Household';
import { Step1ConnectBank } from './steps/Step1ConnectBank';
import { Step2Income } from './steps/Step2Income';
import { Step3FixedExpenses } from './steps/Step3FixedExpenses';
import { Step4Savings } from './steps/Step4Savings';
import { Step5EmergencyGoals } from './steps/Step5EmergencyGoals';
import { Step5Review } from './steps/Step5Review';

export function OnboardingPage() {
    const { user, loading } = useAuth();
    const [step, setStep] = useState(0);

    // Form State
    const [formData, setFormData] = useState({
        householdSize: null,
        netIncome: '',
        payFrequency: '',
        paycheckAmount: '',
        incomeManuallyOverridden: false,
        fixedExpensesDetail: [],
        fixedExpensesTotal: 0,
        savingsGoal: 'GENERAL',
        savingsStyle: 'LIGHT',
        customSavingsAmount: null,
        emergencyStatus: null,
        selectedGoals: [],
        goalAllocations: {},
        customGoalName: '',
        emergencyMonths: 4,
    });

    const updateData = (updates) => {
        setFormData(prev => ({ ...prev, ...updates }));
    };

    const nextStep = () => setStep(s => s + 1);
    const prevStep = () => setStep(s => Math.max(0, s - 1));

    if (loading) return null; // Or spinner
    if (!user) return <Navigate to="/auth" replace />;

    // Step Rendering
    const renderStep = () => {
        switch (step) {
            case 0:
                return (
                    <Step0Household
                        value={formData.householdSize}
                        onChange={(val) => updateData({ householdSize: val })}
                        onNext={nextStep}
                    />
                );
            case 1:
                return (
                    <Step1ConnectBank
                        onNext={nextStep}
                        onSkip={nextStep}
                    />
                );
            case 2:
                return (
                    <Step2Income
                        value={formData}
                        onChange={(incomeData) => updateData(incomeData)}
                        onNext={nextStep}
                    />
                );
            case 3:
                return (
                    <Step3FixedExpenses
                        expenses={formData.fixedExpensesDetail}
                        onUpdate={(detail) => {
                            const total = detail.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
                            updateData({ fixedExpensesDetail: detail, fixedExpensesTotal: total });
                        }}
                        onNext={nextStep}
                    />
                );
            case 4:
                return (
                    <Step4Savings
                        data={formData}
                        onUpdate={updateData}
                        onNext={nextStep}
                    />
                );
            case 5:
                return (
                    <Step5EmergencyGoals
                        data={formData}
                        onUpdate={updateData}
                        onNext={nextStep}
                    />
                );
            case 6:
                return (
                    <Step5Review
                        data={formData}
                    />
                );
            default:
                return null;
        }
    };

    const progress = ((step + 1) / 7) * 100;

    return (
        <div className="min-h-screen bg-stone-50 md:bg-stone-100 flex items-center justify-center p-0 md:p-6">
            <div className="w-full max-w-lg bg-white min-h-screen md:min-h-0 md:h-auto md:rounded-3xl shadow-xl overflow-hidden flex flex-col relative">

                {/* Header / Progress */}
                <div className="px-6 pt-12 pb-4 md:pt-6">
                    <div className="flex items-center justify-between mb-4">
                        {step > 0 && (
                            <button onClick={prevStep} className="p-2 -ml-2 hover:bg-stone-100 rounded-full transition-colors">
                                <ChevronLeft className="w-6 h-6 text-stone-600" />
                            </button>
                        )}
                        <span className="text-xs font-semibold text-stone-400 uppercase tracking-wider mx-auto">
                            Step {step + 1} of 7
                        </span>
                        <div className="w-10" /> {/* Spacer for centering */}
                    </div>

                    <div className="h-1 bg-stone-100 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-stone-800 transition-all duration-500 ease-out"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 px-6 pb-8 md:pb-8 overflow-y-auto">
                    {renderStep()}
                </div>

            </div>
        </div>
    );
}
