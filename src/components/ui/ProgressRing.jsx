import React from 'react';

export function ProgressRing({
    percentage,
    size = 100,
    strokeWidth = 5,
    className = ''
}) {
    const radius = (size / 2) - strokeWidth;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference * (1 - percentage / 100);

    return (
        <div className={`relative ${className}`} style={{ width: size, height: size }}>
            <svg width={size} height={size} className="transform -rotate-90">
                {/* Background ring */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="#e7e5e4"
                    strokeWidth={strokeWidth}
                    fill="none"
                />
                {/* Progress ring */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="#292524"
                    strokeWidth={strokeWidth}
                    fill="none"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    className="progress-ring"
                    style={{ filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.1))' }}
                />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-display text-xl font-semibold text-stone-800">
                    {Math.round(percentage)}%
                </span>
            </div>
        </div>
    );
}
