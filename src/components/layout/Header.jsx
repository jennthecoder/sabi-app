import React from 'react';
import { Bell } from 'lucide-react';

export function Header({ userName = 'Jennifer', onNotificationClick }) {
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 17) return 'Good afternoon';
        return 'Good evening';
    };

    return (
        <header className="safe-top px-5 pt-6 pb-4 sticky top-0 z-40 bg-gradient-to-b from-stone-50 via-stone-50/98 to-transparent backdrop-blur-xl">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="font-display text-3xl font-medium text-stone-800">GoalCard</h1>
                    <p className="text-sm text-stone-500 mt-0.5">
                        {getGreeting()}, {userName}
                    </p>
                </div>
                <button
                    onClick={onNotificationClick}
                    className="relative p-2.5 rounded-full transition-colors active:scale-95"
                >
                    <Bell className="w-5 h-5 text-stone-600" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full animate-pulse-slow" />
                </button>
            </div>
        </header>
    );
}
