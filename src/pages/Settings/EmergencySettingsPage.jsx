import React, { useEffect, useState } from 'react';
import { Card } from '../../components/ui';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { getEmergencySettings, updateEmergencyMonths } from '../../services/emergencyService';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const MONTH_OPTIONS = [4, 5, 6, 9, 12];

export function EmergencySettingsPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [data, setData] = useState(null);
    const [selectedMonths, setSelectedMonths] = useState(null);

    useEffect(() => {
        let active = true;
        const load = async () => {
            if (!user) return;
            try {
                setLoading(true);
                const settings = await getEmergencySettings(user.id);
                if (active) {
                    setData(settings);
                    setSelectedMonths(settings.emergencyMonths);
                }
            } catch (error) {
                console.error(error);
                toast.error('Failed to load emergency settings.');
            } finally {
                if (active) setLoading(false);
            }
        };
        load();
        return () => {
            active = false;
        };
    }, [user]);

    const handleChangeMonths = (months) => {
        if (!user) return;
        setSelectedMonths(months);
    };

    const handleSave = async () => {
        if (!user || selectedMonths === null || data?.emergencyMonths === selectedMonths) return;
        try {
            setSaving(true);
            const result = await updateEmergencyMonths(user.id, selectedMonths);
            setData((prev) => ({
                ...prev,
                emergencyMonths: result.emergencyMonths,
                emergencyTarget: result.emergencyTarget,
                emergencyGoal: result.emergencyGoal,
            }));
            toast.success('Emergency fund updated.');
            if (result.allocationChange === 'forced_emergency') {
                toast.warning('Emergency fund is now your priority again.');
            } else if (result.allocationChange === 'restore_previous') {
                toast.info('Restored your previous savings allocations.');
            }
            navigate('/settings');
        } catch (error) {
            console.error(error);
            toast.error('Unable to update emergency fund.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-stone-200 border-t-stone-800 rounded-full animate-spin" />
            </div>
        );
    }

    if (!data) {
        return <div className="text-sm text-stone-500">No emergency fund data yet.</div>;
    }

    const currentAmount = Number(data.emergencyGoal?.current_amount) || 0;
    const monthlyBaseline = Number(data.monthlyEssentialBaseline) || 0;
    const effectiveMonths = selectedMonths ?? data.emergencyMonths;
    const targetAmount = Math.round(monthlyBaseline * (effectiveMonths || 0));

    return (
        <div className="space-y-5 animate-fadeInUp">
            <Card className="rounded-3xl p-6 space-y-3">
                <div>
                    <h2 className="font-medium text-stone-800">Emergency Fund</h2>
                    <p className="text-sm text-stone-500 mt-1">
                        4 months is our default. Increase it if your income is variable or you want extra security.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                    {MONTH_OPTIONS.map((option) => (
                        <button
                            key={option}
                            onClick={() => handleChangeMonths(option)}
                            disabled={saving}
                            className={`px-4 py-2 rounded-full text-sm font-medium border transition ${
                                selectedMonths === option
                                    ? 'bg-stone-900 text-white border-stone-900'
                                    : 'bg-white text-stone-700 border-stone-200 hover:border-stone-300'
                            }`}
                        >
                            {option} months
                        </button>
                    ))}
                </div>
            </Card>

            <Card className="rounded-3xl p-6 space-y-4">
                <div className="flex justify-between text-sm">
                    <span className="text-stone-500">Essential monthly baseline</span>
                    <span className="font-medium text-stone-800">${monthlyBaseline.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-stone-500">Emergency target</span>
                    <span className="font-medium text-stone-800">${targetAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-stone-500">Current amount</span>
                    <span className="font-medium text-stone-800">${currentAmount.toLocaleString()}</span>
                </div>
            </Card>

            <Card variant="outlined" className="rounded-2xl p-5 text-left">
                <p className="text-sm text-stone-600">
                    Emergency target updates are based on fixed expenses plus groceries and transport.
                </p>
            </Card>

            <Button
                onClick={handleSave}
                disabled={saving || selectedMonths === null || selectedMonths === data.emergencyMonths}
                className="w-full"
            >
                {saving ? 'Saving...' : 'Save'}
            </Button>
        </div>
    );
}
