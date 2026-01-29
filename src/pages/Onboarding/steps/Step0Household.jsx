import React from 'react';
import { User, Users, Baby } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

const HOUSEHOLD_OPTIONS = [
    { id: 'JUST_ME', label: 'Just Me', icon: User, desc: 'Individual budget' },
    { id: 'TWO_PEOPLE', label: 'Two People', icon: Users, desc: 'Couples / Partners' },
    { id: 'FAMILY_3_PLUS', label: 'Family (3+)', icon: Baby, desc: 'Family budget' },
];

export function Step0Household({ value, onChange, onNext }) {
    return (
        <div className="space-y-6 animate-fadeInUp">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-stone-800 font-display">Household Size</h2>
                <p className="text-stone-500 mt-2">How many people does this budget cover?</p>
            </div>

            <div className="space-y-4">
                {HOUSEHOLD_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const isSelected = value === option.id;
                    return (
                        <button
                            key={option.id}
                            onClick={() => onChange(option.id)}
                            className={`w-full p-4 rounded-2xl border-2 transition-all flex items-center gap-4 text-left group relative overflow-hidden ${isSelected
                                ? 'border-stone-800 bg-stone-50'
                                : 'border-stone-100 bg-white hover:border-stone-200'
                                }`}
                        >
                            <div className={`p-3 rounded-xl transition-colors ${isSelected ? 'bg-stone-800 text-white' : 'bg-stone-100 text-stone-600 group-hover:bg-stone-200'
                                }`}>
                                <Icon className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className={`font-semibold text-lg ${isSelected ? 'text-stone-900' : 'text-stone-700'}`}>
                                    {option.label}
                                </h3>
                                <p className="text-sm text-stone-400">{option.desc}</p>
                            </div>

                            {isSelected && (
                                <div className="absolute right-4 top-1/2 -translate-y-1/2 w-3 h-3 bg-stone-800 rounded-full shadow-sm" />
                            )}
                        </button>
                    );
                })}
            </div>

            <Button
                onClick={onNext}
                disabled={!value}
                className="w-full py-4 mt-8"
            >
                Continue
            </Button>
        </div>
    );
}
