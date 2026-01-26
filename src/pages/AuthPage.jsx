import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button'; // Assuming Button component exists based on file listing
import { Wallet, Smartphone, ShieldCheck, ArrowRight } from 'lucide-react';
import { toast } from 'react-toastify';

export function AuthPage() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { signInWithEmail, signUpWithEmail } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (loading) return;

        setLoading(true);
        setError(null);
        try {
            if (isLogin) {
                const { error } = await signInWithEmail(email, password);
                if (error) throw error;
                toast.success('Welcome back!');
            } else {
                const { error } = await signUpWithEmail(email, password);
                if (error) throw error;
                toast.success('Account created! Please check your email.');
            }
        } catch (err) {
            console.error(err);
            const msg = err.status === 429 ? 'Too many attempts. Please try again later.' : err.message;
            setError(msg);
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-stone-50 via-rose-50/10 to-amber-50/5 flex flex-col items-center justify-center p-6">
            {/* Background decorations */}
            <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-200/20 blur-[100px] rounded-full" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-amber-200/20 blur-[100px] rounded-full" />
            </div>

            <div className="w-full max-w-md z-10 space-y-8 animate-fadeInUp">
                <div className="text-center space-y-2">
                    <div className="mx-auto w-16 h-16 bg-gradient-to-br from-stone-800 to-stone-600 rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-stone-200">
                        <Wallet className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="font-display text-4xl font-semibold text-stone-800">
                        GoalCard
                    </h1>
                    <p className="text-stone-500 text-lg">
                        Master your budget with elegance.
                    </p>
                </div>

                <Card className="p-8 backdrop-blur-xl bg-white/70 border-white/50 shadow-xl">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-stone-700 mb-1.5 ml-1">Email</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl bg-stone-50 border-0 ring-1 ring-stone-200 focus:ring-2 focus:ring-stone-800 focus:bg-white transition-all outline-none placeholder:text-stone-400"
                                    placeholder="hello@example.com"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-stone-700 mb-1.5 ml-1">Password</label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl bg-stone-50 border-0 ring-1 ring-stone-200 focus:ring-2 focus:ring-stone-800 focus:bg-white transition-all outline-none placeholder:text-stone-400"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm flex items-center gap-2">
                                <ShieldCheck className="w-4 h-4" />
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 px-4 bg-stone-900 text-stone-50 rounded-xl font-medium shadow-lg shadow-stone-900/10 hover:bg-stone-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                        >
                            {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
                            {!loading && <ArrowRight className="w-4 h-4" />}
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-stone-100 text-center">
                        <p className="text-stone-500 text-sm">
                            {isLogin ? "Don't have an account?" : "Already have an account?"}
                            <button
                                onClick={() => setIsLogin(!isLogin)}
                                className="ml-2 font-medium text-stone-900 hover:text-stone-700 transition-colors"
                            >
                                {isLogin ? 'Sign up' : 'Sign in'}
                            </button>
                        </p>
                    </div>
                </Card>

                <div className="flex items-center justify-center gap-6 text-stone-400 text-xs">
                    <div className="flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Secure Encryption</span>
                    </div>
                    <div className="w-1 h-1 bg-stone-300 rounded-full" />
                    <div className="flex items-center gap-1.5">
                        <Smartphone className="w-3.5 h-3.5" />
                        <span>Cross-platform</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
