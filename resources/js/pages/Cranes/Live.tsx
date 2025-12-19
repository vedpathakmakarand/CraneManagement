// resources/js/Pages/Cranes/Live.tsx
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { Activity, Bolt, Cpu, FileWarningIcon, Gauge, Thermometer, Zap } from 'lucide-react';
import { JSX, useEffect, useMemo, useRef, useState } from 'react';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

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
            href: '/cranes',
        },
    ];

    /**
     * Simplified: only read *_Power_Consumption values (kWh) from API.
     * Drives: MH, CT, LT, AH
     * Returns metrics and totalEnergyKwh
     */
    function useDriveMetrics(data: Record<string, any>) {
        return useMemo(() => {
            const drives = ['MH', 'CT', 'LT', 'AH'];

            const metrics: {
                [drive: string]: {
                    energyKwh: number;
                };
            } = {};

            let totalEnergy = 0;

            drives.forEach((d) => {
                const key = `${d}_Power_Consumption`;
                const val = data?.[key];

                const energy = val === undefined || val === null || val === '' ? 0 : Number(val);
                const energyNum = Number.isFinite(energy) ? energy : 0;

                metrics[d] = { energyKwh: energyNum };
                totalEnergy += energyNum;
            });

            const utilization = drives.map((d) => ({
                drive: d,
                energyKwh: metrics[d].energyKwh,
                percent: totalEnergy > 0 ? (metrics[d].energyKwh / totalEnergy) * 100 : 0,
            }));

            return {
                metrics,
                utilization,
                totalEnergyKwh: Number(totalEnergy.toFixed(4)),
            };
        }, [data]);
    }

    /** small Pie SVG component:
     * slices: array of {label, value, color}
     */
    function SimplePie({ slices, size = 260 }: { slices: { label: string; value: number; color: string }[]; size?: number }) {
        const radius = size / 2;
        const circumference = radius * 2 * Math.PI;
        const viewBox = `0 0 ${size} ${size}`;
        const total = slices.reduce((s, x) => s + x.value, 0) || 1;

        let offset = 0;

        return (
            <svg width={size} height={size} viewBox={viewBox} role="img" aria-label="pie">
                {slices.map((s, idx) => {
                    const fraction = s.value / total;
                    const strokeDasharray = `${fraction * circumference} ${circumference}`;
                    const strokeDashoffset = -offset;
                    offset += fraction * circumference;
                    return (
                        <g key={idx} transform={`translate(${radius}, ${radius})`}>
                            <circle
                                r={radius * 0.9}
                                cx={0}
                                cy={0}
                                fill="none"
                                stroke={s.color}
                                strokeWidth={radius * 1.8}
                                strokeDasharray={strokeDasharray}
                                strokeDashoffset={strokeDashoffset}
                                style={{ transition: 'stroke-dasharray 300ms ease, stroke-dashoffset 300ms ease' }}
                            />
                        </g>
                    );
                })}
            </svg>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${crane.name} Live`} />
            <div className="p-6">
                <h1 className="mb-4 text-2xl font-bold">{crane.name} — Live Data</h1>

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

                {/* ---------- Top Widgets Row ---------- */}
                <div className="my-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                    {/* Left: Energy Share Pie */}
                    {/* Left: Energy Share Pie (Recharts) */}
                    <div className="rounded border bg-gray-50 p-4 shadow-sm">
                        <h3 className="mb-3 text-center text-sm font-bold">MOTION WISE UTILIZATION</h3>

                        {(() => {
                            const { utilization } = useDriveMetrics(data);

                            // transform to recharts data
                            const chartData = utilization.map((u) => ({
                                name: u.drive,
                                value: Number(u.energyKwh || 0),
                                percent: Number(u.percent || 0),
                            }));

                            const colors: Record<string, string> = { MH: '#2b6cb0', CT: '#f97316', LT: '#9ca3af', AH: '#f59e0b' };
                            const cells = chartData.map((d) => colors[d.name as keyof typeof colors] || '#333');

                            return (
                                <div className="flex items-center justify-center">
                                    {/* square container to keep pie round */}
                                    <div className="h-56 w-56">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={chartData}
                                                    dataKey="value"
                                                    nameKey="name"
                                                    cx="50%"
                                                    cy="50%"
                                                    outerRadius={80}
                                                    innerRadius={36}
                                                    labelLine={false}
                                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
                                                >
                                                    {chartData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={cells[index]} />
                                                    ))}
                                                </Pie>

                                                <Tooltip formatter={(value: number) => `${Number(value).toFixed(2)} kWh`} />

                                                {/* right-side legend */}
                                                {/* <Legend
                                                    layout="vertical"
                                                    verticalAlign="middle"
                                                    align="right"
                                                    iconType="circle"
                                                    wrapperStyle={{ right: -10, top: 20 }}
                                                /> */}
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>

                                    {/* Desktop legend & percentages (optional, hidden on small screens) */}
                                    <div className="ml-4 hidden md:block">
                                        <ul className="space-y-2 text-sm">
                                            {utilization.map((u) => (
                                                <li key={u.drive} className="flex items-center gap-3">
                                                    <span
                                                        className="h-3 w-3 rounded-sm"
                                                        style={{ background: colors[u.drive as keyof typeof colors] }}
                                                    />
                                                    <span className="w-10 font-medium">{u.drive}</span>
                                                    <span className="text-gray-600">{u.percent.toFixed(1)}%</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            );
                        })()}
                    </div>

                    {/* Middle: Total Power Consumption */}
                    <div className="flex flex-col items-center justify-center rounded border bg-gray-50 p-6 shadow-sm">
                        <h3 className="mb-3 text-center text-sm font-bold">TOTAL POWER CONSUMPTION</h3>
                        {(() => {
                            const { totalEnergyKwh } = useDriveMetrics(data);
                            return (
                                <div className="text-center">
                                    <div className="text-4xl font-extrabold text-green-600 md:text-6xl">
                                        {totalEnergyKwh.toFixed(2)}
                                        <span className="text-lg">kWh</span>
                                    </div>
                                </div>
                            );
                        })()}
                    </div>

                    {/* Right: Drive Wise Power Consumption */}
                    <div className="rounded border bg-gray-50 p-4 shadow-sm">
                        <h3 className="mb-3 text-center text-sm font-bold">DRIVE WISE POWER CONSUMPTION</h3>
                        <div className="mt-2 space-y-3">
                            {(() => {
                                const { utilization } = useDriveMetrics(data);
                                return utilization.map((u) => (
                                    <div key={u.drive} className="flex items-center justify-between">
                                        <div className="font-medium">{u.drive}</div>
                                        <div className="font-semibold text-green-600">{u.energyKwh.toFixed(2)}kWh</div>
                                    </div>
                                ));
                            })()}
                        </div>
                    </div>
                </div>
                {/* ---------- End Top Widgets Row ---------- */}

                {/* ---------- Device Groups ---------- */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {groups.map((group) => (
                        <div key={group} className="rounded-2xl border border-blue-100 bg-white p-4 shadow-md">
                            <h2 className="mb-2 text-lg font-semibold text-blue-600">{group} Device</h2>
                            <div className="max-h-[500px] space-y-1 overflow-auto text-sm text-gray-700">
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
