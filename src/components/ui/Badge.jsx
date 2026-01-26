import React from 'react';

export function Badge({ children, variant = 'default', className = '' }) {
    const variants = {
        default: 'bg-stone-100 text-stone-600',
        warning: 'bg-amber-100 text-amber-700',
        paused: 'bg-stone-200 text-stone-600',
        success: 'bg-green-100 text-green-700',
    };

    return (
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${variants[variant]} ${className}`}>
            {children}
        </span>
    );
}
