import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from '../ui';
import { getCategoryIcon, getCategoryName } from '../../constants/categories';
import { useBudget } from '../../context/BudgetContext';

export function BudgetEditModal({ isOpen, onClose, categoryId }) {
    const { budgetData, totalBudget, updateCategoryBudget } = useBudget();
    const [tempValue, setTempValue] = useState(0);

    const categoryData = categoryId ? budgetData.categories[categoryId] : null;

    // Use categoryData?.allocated for initial state if available, but since hooks order matters, we use 0 and sync.
    // Actually best to just sync.
    const categoryName = categoryId ? getCategoryName(categoryId) : '';

    useEffect(() => {
        if (categoryData && categoryData.allocated !== tempValue) {
            setTempValue(categoryData.allocated);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [categoryData]);

    if (!isOpen || !categoryId || !categoryData) return null;

    const handleSave = () => {
        updateCategoryBudget(categoryId, tempValue);
        onClose();
    };

    const adjustButtons = [
        { label: '-$100', value: -100 },
        { label: '-$50', value: -50 },
        { label: '$0', value: 0, isReset: true },
        { label: '+$50', value: 50 },
        { label: '+$100', value: 100 },
        { label: '+$250', value: 250 },
    ];

    return (
        <div
            className="fixed inset-0 bg-stone-900/30 backdrop-blur-sm z-50 flex items-end animate-fadeInUp"
            onClick={onClose}
        >
            <div
                className="w-full glass-card rounded-t-3xl p-6 shadow-xl animate-slideInFromBottom"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-stone-100">
                            {React.createElement(getCategoryIcon(categoryId), { className: "w-6 h-6 text-stone-600" })}
                        </div>
                        <div>
                            <h3 className="font-medium text-stone-800 text-lg">{categoryName}</h3>
                            <p className="text-sm text-stone-500">Monthly allocation</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full transition-colors active:scale-95"
                    >
                        <X className="w-5 h-5 text-stone-600" />
                    </button>
                </div>

                <div className="space-y-6">
                    {/* Amount Display */}
                    <div className="text-center py-8">
                        <div className="flex items-center justify-center gap-2 mb-2">
                            <span className="font-display text-6xl font-semibold text-stone-800">
                                ${tempValue}
                            </span>
                        </div>
                        <p className="text-sm text-stone-500">
                            {Math.round((tempValue / totalBudget) * 100)}% of spending budget
                        </p>
                    </div>

                    {/* Quick Adjust Buttons */}
                    <div className="grid grid-cols-3 gap-3">
                        {adjustButtons.map(({ label, value, isReset }) => (
                            <button
                                key={label}
                                onClick={() => isReset ? setTempValue(0) : setTempValue(Math.max(0, tempValue + value))}
                                className="glass-card rounded-2xl p-4 shadow-sm active:scale-95 transition-transform"
                            >
                                <p className="text-2xl font-semibold text-stone-800 mb-1">{label}</p>
                                <p className="text-xs text-stone-500">{isReset ? 'Reset' : value > 0 ? 'Increase' : 'Decrease'}</p>
                            </button>
                        ))}
                    </div>

                    {/* Custom Input */}
                    <div>
                        <label className="text-xs text-stone-600 mb-2 block">Or enter exact amount</label>
                        <input
                            type="number"
                            value={tempValue}
                            onChange={(e) => setTempValue(Math.max(0, parseInt(e.target.value) || 0))}
                            className="w-full px-4 py-3 border border-stone-300 rounded-xl text-center text-lg font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                            placeholder="0"
                        />
                    </div>

                    {/* Save Button */}
                    <Button onClick={handleSave} className="w-full py-4 rounded-2xl">
                        Save Changes
                    </Button>
                </div>
            </div>
        </div>
    );
}
