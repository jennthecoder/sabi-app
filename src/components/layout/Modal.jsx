import React from 'react';
import { X } from 'lucide-react';

export function Modal({ isOpen, onClose, children, title }) {
    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-stone-900/30 backdrop-blur-sm z-50 flex items-end animate-fadeInUp"
            onClick={onClose}
        >
            <div
                className="w-full glass-card rounded-t-3xl p-6 shadow-xl max-h-[85vh] overflow-y-auto animate-slideInFromBottom"
                onClick={(e) => e.stopPropagation()}
            >
                {title && (
                    <div className="flex items-start justify-between mb-6">
                        <h3 className="font-medium text-stone-800 text-lg">{title}</h3>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-full transition-colors active:scale-95"
                        >
                            <X className="w-5 h-5 text-stone-600" />
                        </button>
                    </div>
                )}
                {children}
            </div>
        </div>
    );
}
