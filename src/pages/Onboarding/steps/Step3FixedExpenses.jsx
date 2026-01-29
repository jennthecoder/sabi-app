import React from 'react';
import { Plus, Trash2, Home, Zap, Smartphone, Clapperboard, Car, Shield } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

const DEFAULT_EXPENSES = [
    { id: 'rent', label: 'Rent / Mortgage', amount: '', icon: Home },
    { id: 'utilities', label: 'Utilities', amount: '', icon: Zap },
    { id: 'phone', label: 'Phone & Internet', amount: '', icon: Smartphone },
    { id: 'subscriptions', label: 'Subscriptions', amount: '', icon: Clapperboard },
    { id: 'car_payment', label: 'Car Payment', amount: '', icon: Car },
    { id: 'car_insurance', label: 'Car Insurance', amount: '', icon: Shield },
];

export function Step3FixedExpenses({ expenses, onUpdate, onNext }) {
    // expenses is array: [{ id, label, amount }]

    // Initialize if empty
    React.useEffect(() => {
        if (!expenses || expenses.length === 0) {
            onUpdate(DEFAULT_EXPENSES);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleChange = (id, newAmount) => {
        const normalized = newAmount === '' ? '' : String(Math.max(0, Number(newAmount) || 0));
        const updated = expenses.map(exp =>
            exp.id === id ? { ...exp, amount: normalized } : exp
        );
        onUpdate(updated);
    };

    const handleAdd = () => {
        const newId = `custom_${Date.now()}`;
        onUpdate([...expenses, { id: newId, label: 'Other Expense', amount: '', isCustom: true }]);
    };

    const handleRemove = (id) => {
        onUpdate(expenses.filter(e => e.id !== id));
    };

    const handleLabelChange = (id, newLabel) => {
        const updated = expenses.map(exp =>
            exp.id === id ? { ...exp, label: newLabel } : exp
        );
        onUpdate(updated);
    };

    const totalFixed = expenses.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);

    return (
        <div className="space-y-6 animate-fadeInUp pb-24">
            {/* pb-24 for floating footer */}
            <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-stone-800 font-display">Fixed Expenses</h2>
                <p className="text-stone-500 mt-2">Monthly obligations you can’t easily pause.</p>
            </div>

            <div className="space-y-3">
                {expenses.map((item) => {
                    const Icon = item.icon || Plus; // fallback
                    return (
                        <div key={item.id} className="bg-white border border-stone-200 rounded-xl p-4 flex items-center gap-3 shadow-sm">
                            <div className="p-2 bg-stone-100 rounded-lg text-stone-500">
                                {item.isCustom ? (
                                    <button onClick={() => handleRemove(item.id)} className="text-red-400 hover:text-red-600">
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                ) : (
                                    <Icon className="w-5 h-5" />
                                )}
                            </div>

                            <div className="flex-1">
                                {item.isCustom ? (
                                    <input
                                        type="text"
                                        value={item.label}
                                        onChange={(e) => handleLabelChange(item.id, e.target.value)}
                                        className="w-full text-sm font-medium text-stone-700 outline-none placeholder:text-stone-300"
                                        placeholder="Expense Name"
                                        autoFocus
                                    />
                                ) : (
                                    <p className="text-sm font-medium text-stone-700">{item.label}</p>
                                )}
                            </div>

                            <div className="relative w-28">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">$</span>
                                <input
                                    type="number"
                                    value={item.amount}
                                    onChange={(e) => handleChange(item.id, e.target.value)}
                                    placeholder="0"
                                    className="w-full pl-6 pr-3 py-2 bg-stone-50 rounded-lg text-right font-semibold text-stone-800 focus:ring-2 focus:ring-stone-200 outline-none"
                                />
                            </div>
                        </div>
                    );
                })}

                <button
                    onClick={handleAdd}
                    className="w-full py-3 border-2 border-dashed border-stone-200 rounded-xl text-stone-400 font-medium hover:text-stone-600 hover:border-stone-300 transition-all flex items-center justify-center gap-2"
                >
                    <Plus className="w-4 h-4" />
                    Add another
                </button>
            </div>

            {/* Floating Footer for Total & Next */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white/90 backdrop-blur-md border-t border-stone-200 safe-bottom">
                <div className="flex items-center justify-between mb-4 px-2">
                    <span className="text-stone-500 font-medium">Total Fixed</span>
                    <span className="text-xl font-bold text-stone-800">${totalFixed.toFixed(0)}</span>
                </div>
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
