import React, { useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { Card } from '../../components/ui';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { getEmergencySettings } from '../../services/emergencyService';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { IncomeSettings } from './components/IncomeSettings';

export function SettingsPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);

    useEffect(() => {
        let active = true;
        const load = async () => {
            if (!user) return;
            try {
                setLoading(true);
                const settings = await getEmergencySettings(user.id);
                if (active) setData(settings);
            } catch (error) {
                console.error(error);
                toast.error('Failed to load settings.');
            } finally {
                if (active) setLoading(false);
            }
        };
        load();
        return () => {
            active = false;
        };
    }, [user]);

    if (loading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-stone-200 border-t-stone-800 rounded-full animate-spin" />
            </div>
        );
    }

    if (!data) {
        return <div className="text-sm text-stone-500">No settings available.</div>;
    }

    const monthlyBaseline = Number(data.monthlyEssentialBaseline) || 0;
    const targetAmount = Number(data.emergencyTarget) || 0;
    const currentAmount = Number(data.emergencyGoal?.current_amount) || 0;

    return (
        <div className="space-y-5 animate-fadeInUp">
            <IncomeSettings />

            <Card className="rounded-3xl p-6 space-y-4">
                <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl bg-stone-100">
                        <ShieldAlert className="w-6 h-6 text-stone-600" />
                    </div>
                    <div className="flex-1">
                        <h2 className="font-medium text-stone-800">Emergency Fund</h2>
                        <p className="text-sm text-stone-500">
                            {data.emergencyMonths} month target
                        </p>
                    </div>
                    <Button
                        variant="outline"
                        className="px-3 py-1 text-xs"
                        onClick={() => navigate('/settings/emergency')}
                    >
                        Edit
                    </Button>
                </div>

                <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-stone-500">Essential monthly baseline</span>
                        <span className="font-medium text-stone-800">${monthlyBaseline.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-stone-500">Emergency target</span>
                        <span className="font-medium text-stone-800">${targetAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-stone-500">Current amount</span>
                        <span className="font-medium text-stone-800">${currentAmount.toLocaleString()}</span>
                    </div>
                </div>
            </Card>
        </div>
    );
}
