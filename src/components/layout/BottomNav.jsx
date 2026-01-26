import React from 'react';
import { Home, PieChart, TrendingUp } from 'lucide-react';

const NAV_ITEMS = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'budget', icon: PieChart, label: 'Budget' },
    { id: 'savings', icon: TrendingUp, label: 'Savings' },
];

export function BottomNav({ activeTab, onTabChange }) {
    return (
        <nav className="fixed bottom-0 left-0 right-0 safe-bottom glass-card border-t border-stone-200/40 z-40">
            <div className="flex items-center justify-around px-4 py-3">
                {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                        <button
                            key={item.id}
                            onClick={() => onTabChange(item.id)}
                            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${activeTab === item.id
                                ? 'text-stone-800'
                                : 'text-stone-400 active:scale-95'
                                }`}
                        >
                            <Icon className="w-6 h-6" />
                            <span className="text-xs font-medium">{item.label}</span>
                        </button>
                    );
                })}
            </div>
        </nav>
    );
}
