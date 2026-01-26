import React from 'react';
import { Moon, X } from 'lucide-react';
import { Button } from '../ui';

export function NudgeModal({ isOpen, onClose }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-stone-900/30 backdrop-blur-sm z-50 flex items-end animate-fadeInUp">
            <div className="w-full glass-card rounded-t-3xl p-6 shadow-xl max-h-[80vh] overflow-y-auto animate-slideInFromBottom">
                <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-3">
                        <div className="p-2.5 bg-amber-100/60 rounded-xl flex-shrink-0">
                            <Moon className="w-5 h-5 text-amber-700" />
                        </div>
                        <div>
                            <h3 className="font-medium text-stone-800 mb-1">Late Night Protection</h3>
                            <p className="text-sm text-stone-600 leading-relaxed">
                                Your Fun and Shopping categories are paused until 6am. Take a breath — tomorrow's a new day.
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full transition-colors active:scale-95"
                    >
                        <X className="w-5 h-5 text-stone-600" />
                    </button>
                </div>

                <div className="space-y-3 pt-4 border-t border-stone-200/60">
                    <Button onClick={onClose} className="w-full">
                        Got it
                    </Button>
                    <Button variant="secondary" onClick={onClose} className="w-full">
                        Override (not recommended)
                    </Button>
                </div>
            </div>
        </div>
    );
}
