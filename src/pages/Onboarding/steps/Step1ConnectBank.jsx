import React from 'react';
import { Landmark, ArrowRight, ShieldCheck } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

// Mock Dev Mode check - in real app use import.meta.env.DEV
const IS_DEV = import.meta.env.DEV;

// eslint-disable-next-line no-unused-vars
export function Step1ConnectBank({ onNext, onSkip }) {

    // const handlePlaidSuccess = (publicToken, metadata) => {
    //     // Send public_token to server to exchange for access_token
    //     // For now, we simulate success
    //     console.log('Plaid Success:', publicToken, metadata);
    //     onNext();
    // };

    return (
        <div className="space-y-6 animate-fadeInUp">
            <div className="text-center mb-8">
                <div className="w-16 h-16 bg-stone-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Landmark className="w-8 h-8 text-stone-800" />
                </div>
                <h2 className="text-2xl font-bold text-stone-800 font-display">Connect Bank</h2>
                <p className="text-stone-500 mt-2 px-4">
                    Link your primary account to automate tracking. We use Plaid for secure connection.
                </p>
            </div>

            {/* Placeholder for Plaid Link Button */}
            <div className="p-6 border border-dashed border-stone-300 rounded-2xl bg-stone-50/50 text-center space-y-4">
                <ShieldCheck className="w-8 h-8 text-stone-400 mx-auto" />
                <p className="text-sm text-stone-500">
                    Secure 256-bit encryption. <br /> We never store your login credentials.
                </p>
                <Button
                    className="w-full"
                    onClick={() => {
                        // TODO: trigger Plaid Link
                        alert('Plaid Link integration pending. In Dev mode, use Skip.');
                    }}
                >
                    Link Account securely
                </Button>
            </div>

            {IS_DEV && (
                <div className="pt-4 border-t border-stone-100">
                    <p className="text-xs text-center text-amber-600 mb-3 font-medium bg-amber-50 py-1 rounded-lg">
                        Developer Mode Enabled
                    </p>
                    <button
                        onClick={onSkip}
                        className="w-full py-4 rounded-xl text-stone-500 font-medium hover:text-stone-800 hover:bg-stone-50 transition-colors flex items-center justify-center gap-2"
                    >
                        Skip for now (Dev Only)
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </div>
            )}
        </div>
    );
}
