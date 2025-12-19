import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import {
    Activity,
    ArrowDown,
    ArrowUp,
    Bolt,
    Cpu,
    FileWarningIcon,
    Gauge,
    MoveRight,
    Thermometer,
    Zap,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
     {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Crane 1 Live',
        href: '/crane1live',
    },
];

const groups = ['MH', 'CT', 'LT', 'AH'];

const iconMap = {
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

function formatKey(key) {
    return key.split('_').slice(1).join(' ').replace(/_/g, ' ');
}

export default function Crane1Live() {
    const [data, setData] = useState({});
    const [updatedFields, setUpdatedFields] = useState({});
    const [lastSavedTime, setLastSavedTime] = useState(null);
    const previousDataRef = useRef({});

    const fetchData = async () => {
        try {
            const res = await axios.get('/api/live-data');
            const newData = res.data.data || res.data;
            const savedTime = res.data.last_saved_time || null;

            const prevData = previousDataRef.current;
            const updated = {};
            for (const key in newData) {
                if (prevData[key] !== undefined && prevData[key] !== newData[key]) {
                    updated[key] = true;
                }
            }

            setUpdatedFields(updated);
            setData(newData);
            setLastSavedTime(savedTime);
            previousDataRef.current = newData;

            setTimeout(() => setUpdatedFields({}), 0);
        } catch (err) {
            console.error('Error fetching data:', err);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 2000);
        return () => clearInterval(interval);
    }, []);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Live Data" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="min-h-screen bg-gray-50 p-6">
                    <h1 className="mb-6 text-center text-2xl font-bold">Live Device Data</h1>

                    {lastSavedTime && (
                        <div className="mb-4 text-center text-sm text-gray-600">
                            📍 <span className="font-semibold">Last data saved at:</span>{' '}
                            <span className="text-blue-600">{lastSavedTime}</span>
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                        {groups.map((group) => (
                            <div key={group} className="rounded-2xl border border-blue-100 bg-white p-4 shadow-md">
                                <h2 className="mb-2 text-lg font-semibold text-blue-600">{group} Device</h2>
                                <div className="max-h-[500px] space-y-1 overflow-auto text-sm text-gray-700">
                                    {Object.keys(data)
                                        .filter((key) => key.startsWith(group + '_'))
                                        .map((key) => {
                                            const label = formatKey(key);
                                            const field = key.replace(`${group}_`, '');
                                            const icon = iconMap[field] ?? <Cpu size={16} className="text-gray-400" />;
                                            const isUpdated = updatedFields[key];
                                            const bgColor = isUpdated ? 'bg-yellow-100' : '';

                                            return (
                                                <div
                                                    key={key}
                                                    className={`flex items-center justify-between rounded px-2 py-1 transition-all duration-500 ${bgColor}`}
                                                >
                                                    <div className="flex w-[55%] items-center gap-1 truncate text-gray-600">
                                                        {icon}
                                                        <span>{label}</span>
                                                    </div>
                                                    <div className="flex w-[45%] items-center justify-end gap-1 text-right font-medium">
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
            </div>
        </AppLayout>
    );
}
