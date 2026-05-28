// resources/js/Pages/Cranes/Live.tsx
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { Activity, Bolt, Cpu, FileWarningIcon, Gauge, Thermometer, Zap } from 'lucide-react';
import { JSX, useEffect, useRef, useState } from 'react';

type Crane = { id: number; name: string; identifier?: string };

type Props = {
    crane: Crane;
};

const groups = ['MH', 'CT', 'LT', 'AH'];
const iconMap: Record<string, JSX.Element> = {
    Drive_status: <Zap size={16} />,
    Output_frequency: <Gauge size={16} />,
    Motor_current: <Activity size={16} />,
    Motor_torque: <Bolt size={16} />,
    Mains_voltage: <Zap size={16} />,
    Motor_voltage: <Zap size={16} />,
    Motor_power: <Zap size={16} />,
    Drive_temp: <Thermometer size={16} />,
    Motion_run_time: <Gauge size={16} />,
    Logic_input: <Cpu size={16} />,
    Logic_output: <Cpu size={16} />,
    Altivar_fault_code: <FileWarningIcon size={16} />,
    Encoder: <Activity size={16} />,
    Load_data: <Gauge size={16} />,
    di: <Cpu size={16} />,
};

function formatKey(key: string) {
    return key.split('_').slice(1).join(' ').replace(/_/g, ' ');
}

export default function CraneLive({ crane }: Props) {
    const [data, setData] = useState<Record<string, any>>({});
    const [updatedFields, setUpdatedFields] = useState<Record<string, boolean>>({});
    const previousDataRef = useRef<Record<string, any>>({});
    const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

    const fetchData = async () => {
        try {
            // const res = await axios.get(`/api/cranes/${crane.id}/live-data`);
            // const payload = res.data as any;
            // const newData: Record<string, any> = payload?.data ?? payload ?? {};

            const res = await axios.get(`/api/cranes/${crane.id}/live-data`);
            const payload = res.data as any;

            // Store last_saved_time (if exists)
            setLastSavedTime(payload?.last_saved_time ?? null);

            // Actual live key-value data
            const newData: Record<string, any> = payload?.data ?? {};

            const prev = previousDataRef.current;
            const updated: Record<string, boolean> = {};

            for (const key in newData) {
                if (prev[key] !== undefined && prev[key] !== newData[key]) updated[key] = true;
            }

            setUpdatedFields(updated);
            setData(newData);
            previousDataRef.current = newData;
            setTimeout(() => setUpdatedFields({}), 2000);
        } catch (err) {
            console.error('fetch live data error', err);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 1000);
        return () => clearInterval(interval);
    }, []);

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Crane List',
            href: '/cranes',
        },
        {
            title: `${crane.name} live data`,
            href: `./live`,
        },
        {
            title: `${crane.name} drives live data`,
            href: '#',
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${crane.name} Live`} />
            <div className="p-6">
                <h1 className="mb-4 text-2xl font-bold">{crane.name} — Drives Live Data</h1>

                <div className="text-sm text-gray-600">
                    {lastSavedTime ? (
                        <>
                            <span className="font-medium">Last updated:</span> <span>{lastSavedTime}</span>
                        </>
                    ) : (
                        <span className="text-gray-400 italic">No live data yet</span>
                    )}
                </div>
                <br></br>

                {/* ---------- Device Groups ---------- */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {groups.map((group) => (
                        <div key={group} className="rounded-2xl border border-blue-100 bg-white p-4 shadow-md">
                            <h2 className="mb-2 text-lg font-semibold text-blue-600">{group} Device</h2>
                            <div className="space-y-1 overflow-auto text-sm text-gray-700">
                                {Object.keys(data)
                                    .filter((k) => k.startsWith(group + '_'))
                                    .map((key) => {
                                        const label = formatKey(key);
                                        const field = key.replace(`${group}_`, '');
                                        const icon = iconMap[field] ?? <Cpu size={16} className="text-gray-400" />;
                                        const isUpdated = updatedFields[key];
                                        const bg = isUpdated ? 'bg-yellow-100' : '';
                                        return (
                                            <div
                                                key={key}
                                                className={`flex items-center justify-between rounded px-2 py-1 transition-all duration-500 ${bg}`}
                                            >
                                                <div className="flex w-[55%] items-center gap-2 truncate text-gray-600">
                                                    {icon}
                                                    <span>{label}</span>
                                                </div>

                                                <div className="flex w-[45%] items-center justify-end gap-2 font-medium">
                                                    <span>{String(data[key])}</span>
                                                </div>
                                            </div>
                                        );
                                    })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
