import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';
import { CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

type Crane = { id: number; name: string };

type Props = { crane: Crane };

export default function CraneLive({ crane }: Props) {
    //const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

    // DAILY ENERGY CACHE DATA
    const [dailyEnergy, setDailyEnergy] = useState({
        mh_kwh: 0,
        ct_kwh: 0,
        lt_kwh: 0,
        ah_kwh: 0,
        total_kwh: 0,
    });

    // LINE GRAPH DATA
    const [power30Days, setPower30Days] = useState<any[]>([]);

    // FAULT CODE DATA
    const [activeFaults, setActiveFaults] = useState<string[]>([]);
    const [faults, setFaults] = useState<any[]>([]);
    const [faultMap, setFaultMap] = useState<Record<number, string>>({});

    /* =======================
       FETCH DAILY ENERGY CACHE
    ======================== */
    useEffect(() => {
        const fetchDailyEnergy = async () => {
            try {
                const res = await axios.get(`/api/cranes/${crane.id}/daily-energy`);
                setDailyEnergy(res.data);
            } catch (err) {
                console.error('daily energy fetch error', err);
            }
        };

        // FAULT CODE DETECTION
        const detected: string[] = [];

        (['MH', 'CT', 'LT', 'AH'] as const).forEach((motion) => {
            const code = Number((liveData as any)[`${motion}_Altivar_fault_code`] ?? 0);

            if (code >= 1 && code <= 50) {
                const description = faultMap[code] ?? 'Unknown fault';
                detected.push(`${motion} Fault ${code}: ${description}`);
            }
        });

        setActiveFaults(detected);

        // FAULT CODE DETECTION END

        fetchDailyEnergy();
        const interval = setInterval(fetchDailyEnergy, 60_000); // refresh every minute
        return () => clearInterval(interval);
    }, [crane.id]);

    /* =======================
       FETCH LOAD FAULTS
    ======================== */
    useEffect(() => {
        axios
            .get(`/api/cranes/${crane.id}/faults`)
            .then((res) => setFaults(res.data))
            .catch((err) => console.error(err));
    }, [crane.id]);

    useEffect(() => {
        axios
            .get('/api/altivar-fault-map')
            .then((res) => setFaultMap(res.data))
            .catch((err) => console.error('Fault map load error', err));
    }, []);

    /* =======================
       FETCH LAST 30 DAYS GRAPH
    ======================== */
    useEffect(() => {
        axios
            .get(`/api/cranes/${crane.id}/power-last-30-days`)
            .then((res) => setPower30Days(res.data))
            .catch((err) => console.error(err));
    }, [crane.id]);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Crane List', href: '/cranes' },
        { title: `${crane.name} live data`, href: '/cranes' },
    ];

    /* =======================
       PIE METRICS
    ======================== */
    const utilization = useMemo(() => {
        const total = dailyEnergy.mh_kwh + dailyEnergy.ct_kwh + dailyEnergy.lt_kwh + dailyEnergy.ah_kwh;

        const items = [
            { drive: 'MH', value: dailyEnergy.mh_kwh },
            { drive: 'CT', value: dailyEnergy.ct_kwh },
            { drive: 'LT', value: dailyEnergy.lt_kwh },
            { drive: 'AH', value: dailyEnergy.ah_kwh },
        ];

        return items.map((i) => ({
            ...i,
            percent: total > 0 ? (i.value / total) * 100 : 0,
        }));
    }, [dailyEnergy]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${crane.name} Live`} />
            <div className="p-6">
                <h1 className="mb-4 text-2xl font-bold">{crane.name} — Live Dashboard</h1>
                <a href={`/cranes/${crane.id}/live-drive-data`} className="text-blue-600 underline">
                    View Drives Live Data
                </a>

                {activeFaults.length > 0 && (
                    <div className="mb-4 rounded border border-red-300 bg-red-50 p-3 text-red-700">
                        <strong>⚠️ Fault Alert:</strong>
                        <ul className="mt-1 ml-5 list-disc">
                            {activeFaults.map((f, i) => (
                                <li key={i}>{f} has occurred</li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* =======================
                    TOP WIDGETS
                ======================== */}
                <div className="my-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                    {/* PIE */}
                    <div className="rounded border bg-gray-50 p-4 shadow-sm">
                        <h3 className="mb-3 text-center text-sm font-bold">MOTION WISE UTILIZATION</h3>
                        <div className="mx-auto h-56 w-56">
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie
                                        data={utilization}
                                        dataKey="value"
                                        nameKey="drive"
                                        outerRadius={80}
                                        //label={({ drive, percent }) => `${drive} ${(percent * 100).toFixed(1)}%`}
                                    >
                                        {utilization.map((u) => (
                                            <Cell
                                                key={u.drive}
                                                fill={
                                                    {
                                                        MH: '#2b6cb0',
                                                        CT: '#f97316',
                                                        LT: '#9ca3af',
                                                        AH: '#f59e0b',
                                                    }[u.drive]
                                                }
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* TOTAL */}
                    <div className="flex flex-col items-center justify-center rounded border bg-gray-50 p-6 shadow-sm">
                        <h3 className="mb-3 text-sm font-bold">TOTAL POWER CONSUMPTION</h3>
                        <div className="text-5xl font-extrabold text-green-600">{dailyEnergy.total_kwh.toFixed(2)} kWh</div>
                    </div>

                    {/* DRIVE WISE */}
                    <div className="rounded border bg-gray-50 p-4 shadow-sm">
                        <h3 className="mb-3 text-center text-sm font-bold">DRIVE WISE POWER CONSUMPTION</h3>
                        {utilization.map((u) => (
                            <div key={u.drive} className="flex justify-between">
                                <span>{u.drive}</span>
                                <span className="font-semibold text-green-600">{u.value.toFixed(2)} kWh</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* =======================
                    30 DAY LINE GRAPH
                ======================== */}
                <div className="mt-6 rounded border bg-white p-4 shadow-sm">
                    <h3 className="mb-4 text-sm font-bold">Total Power Consumption – Last 30 Days</h3>
                    <div className="h-[300px]">
                        <ResponsiveContainer>
                            <LineChart data={power30Days}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <Line type="monotone" dataKey="total_kwh" stroke="#16a34a" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* =======================
                    FAULT HISTORY
                ======================== */}
                <div className="mt-6 rounded border bg-white p-4 shadow-sm">
                    <h3 className="mb-4 text-sm font-bold">Fault History</h3>

                    {faults.length === 0 ? (
                        <p className="text-sm text-gray-500">No faults recorded.</p>
                    ) : (
                        <table className="w-full border text-sm">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="border px-2 py-1">Time</th>
                                    <th className="border px-2 py-1">Motion</th>
                                    <th className="border px-2 py-1">Fault Code</th>
                                </tr>
                            </thead>
                            <tbody>
                                {faults.map((f, i) => (
                                    <tr key={i}>
                                        <td className="border px-2 py-1">{new Date(f.occurred_at).toLocaleString()}</td>
                                        <td className="border px-2 py-1 font-medium">{f.motion}</td>
                                        <td className="border px-2 py-1 font-bold text-red-600">{f.fault_code}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
