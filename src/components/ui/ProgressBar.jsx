import React from 'react';

export function ProgressBar({
    percentage,
    status = 'normal',
    height = 'h-1',
    className = ''
}) {
    const getColorClass = () => {
        if (status === 'paused' || percentage >= 100) return 'bg-stone-400/60';
        if (status === 'warning' || percentage >= 75) return 'bg-amber-500';
        return 'bg-stone-800';
    };

    const isPaused = status === 'paused' || percentage >= 100;

    return (
        <div className={`relative ${height} bg-stone-200/50 rounded-full overflow-hidden ${className}`}>
            <div
                className={`progress-bar h-full rounded-full ${getColorClass()}`}
                style={{
                    width: `${Math.min(percentage, 100)}%`,
                    boxShadow: isPaused ? 'none' : '0 1px 2px rgba(0, 0, 0, 0.15)'
                }}
            />
        </div>
    );
}
