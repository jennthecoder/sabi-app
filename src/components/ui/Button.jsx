import React from 'react';

export function Button({ children, variant = 'primary', className = '', ...props }) {
    const baseClasses = 'font-medium rounded-xl transition-transform active:scale-98';

    const variants = {
        primary: 'py-3.5 px-4 bg-stone-800 text-white shadow-sm',
        secondary: 'py-3.5 px-4 text-stone-600',
        icon: 'p-2.5 rounded-full',
        outline: 'py-2.5 px-4 bg-white border border-stone-300 text-stone-800',
    };

    return (
        <button
            className={`${baseClasses} ${variants[variant]} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}
