import React from 'react';

export function Card({ children, className = '', variant = 'glass', onClick }) {
    const baseClasses = 'rounded-2xl shadow-sm';

    const variants = {
        glass: 'glass-card',
        outlined: 'glass-card border-dashed border-stone-300',
        highlight: 'glass-card border-amber-200/30',
    };

    const Component = onClick ? 'button' : 'div';

    return (
        <Component
            className={`${baseClasses} ${variants[variant]} ${className}`}
            onClick={onClick}
        >
            {children}
        </Component>
    );
}
