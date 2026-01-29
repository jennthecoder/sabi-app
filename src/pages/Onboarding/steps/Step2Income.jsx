import React from 'react';
import { DollarSign } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

export function Step2Income({ value, onChange, onNext }) {
    // Local state for display formatting if needed, but simple controlled input works

    const handleSubmit = (e) => {
        e.preventDefault();
        if (value > 0) onNext();
    };

    return (
        <div className="space-y-6 animate-fadeInUp">
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-stone-800 font-display">Monthly Income</h2>
                <p className="text-stone-500 mt-2">What is your total monthly income after tax?</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                <div className="relative">
                    <div className="absolute top-1/2 -translate-y-1/2 left-4 text-stone-400">
                        <DollarSign className="w-6 h-6" />
                    </div>
                    <input
                        type="number"
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        placeholder="0"
                        className="w-full pl-12 pr-4 py-6 text-4xl font-semibold text-center text-stone-800 bg-stone-50 rounded-2xl border-2 border-transparent focus:border-stone-800 focus:bg-white outline-none transition-all placeholder:text-stone-300"
                        autoFocus
                        required
                        min="1"
                    />
                </div>

                <div className="p-4 bg-blue-50 rounded-xl text-blue-700 text-sm">
                    <p><strong>Tip:</strong> Include salary, freelance work, and any other regular income sources.</p>
                </div>

                <Button
                    type="submit"
                    disabled={!value || value <= 0}
                    className="w-full py-4"
                >
                    Continue
                </Button>
            </form>
        </div>
    );
}
