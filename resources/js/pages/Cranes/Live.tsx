import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';
import { CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

type Crane = { id: number; name: string };
type Props = { crane: Crane };

export default function CraneLive({ crane }: Props) {
    /* =======================
       STATES
    ======================== */
    const [liveData, setLiveData] = useState<Record<string, any>>({});
    const [dailyEnergy, setDailyEnergy] = useState({
        mh_kwh: 0,
        ct_kwh: 0,
        lt_kwh: 0,
        ah_kwh: 0,
        total_kwh: 0,
    });

    const [power30Days, setPower30Days] = useState<any[]>([]);

    const [faultMap, setFaultMap] = useState<Record<number, string>>({});
    const [activeFaults, setActiveFaults] = useState<string[]>([]);

    const [faults, setFaults] = useState<any[]>([]);
    const [faultPage, setFaultPage] = useState(1);
    const [faultPagination, setFaultPagination] = useState<any>(null);

    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    /* =======================
       FETCH FAULT MAP
    ======================== */
    useEffect(() => {
        axios
            .get('/api/altivar-fault-map')
            .then((res) => setFaultMap(res.data))
            .catch(() => {});
    }, []);

    /* =======================
       FETCH LIVE DATA (FAULTS)
    ======================== */
    useEffect(() => {
        const fetchLive = async () => {
            try {
                const res = await axios.get(`/api/cranes/${crane.id}/live-data`);
                const data = res.data?.data ?? {};
                setLiveData(data);

                const detected: string[] = [];
                (['MH', 'CT', 'LT', 'AH'] as const).forEach((m) => {
                    const code = Number(data[`${m}_Altivar_fault_code`] ?? 0);
                    if (code >= 1 && code <= 50) {
                        detected.push(`${m} Fault ${code}: ${faultMap[code] ?? 'Unknown fault'}`);
                    }
                });

                setActiveFaults(detected);
            } catch {}
        };

        fetchLive();
        const i = setInterval(fetchLive, 3000);
        return () => clearInterval(i);
    }, [crane.id, faultMap]);

    /* =======================
       FETCH DAILY ENERGY
    ======================== */
    useEffect(() => {
        const fetchEnergy = async () => {
            try {
                const res = await axios.get(`/api/cranes/${crane.id}/daily-energy`);
                setDailyEnergy(res.data);
            } catch {}
        };

        fetchEnergy();
        const i = setInterval(fetchEnergy, 60000);
        return () => clearInterval(i);
    }, [crane.id]);

    /* =======================
       FETCH 30-DAY GRAPH
    ======================== */
    useEffect(() => {
        axios
            .get(`/api/cranes/${crane.id}/power-last-30-days`)
            .then((res) => setPower30Days(res.data))
            .catch(() => {});
    }, [crane.id]);

    /* =======================
       FETCH FAULT HISTORY (PAGINATED)
    ======================== */
    const fetchFaults = (page = 1) => {
        axios
            .get(`/api/cranes/${crane.id}/faults`, {
                params: {
                    page,
                    from_date: fromDate || undefined,
                    to_date: toDate || undefined,
                },
            })
            .then((res) => {
                setFaults(res.data.data ?? []);
                setFaultPagination(res.data);
                setFaultPage(res.data.current_page);
            })
            .catch(() => {});
    };

    useEffect(() => {
        fetchFaults(1);
    }, [crane.id]);

    /* =======================
       PIE DATA
    ======================== */
    const utilization = useMemo(() => {
        const total = dailyEnergy.mh_kwh + dailyEnergy.ct_kwh + dailyEnergy.lt_kwh + dailyEnergy.ah_kwh;

        return [
            { drive: 'MH', value: dailyEnergy.mh_kwh },
            { drive: 'CT', value: dailyEnergy.ct_kwh },
            { drive: 'LT', value: dailyEnergy.lt_kwh },
            { drive: 'AH', value: dailyEnergy.ah_kwh },
        ].map((i) => ({
            ...i,
            percent: total > 0 ? (i.value / total) * 100 : 0,
        }));
    }, [dailyEnergy]);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Crane List', href: '/cranes' },
        { title: `${crane.name} Live`, href: '#' },
    ];

    /* =======================
       RENDER
    ======================== */
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${crane.name} Live`} />

            <div className="p-6">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-3">
                    <div className="p-4 md:col-span-2">
                        <h1 className="text-2xl font-bold">{crane.name} — Live Dashboard</h1>
                    </div>
                    <div className="flex justify-end p-4">
                        <a
                            href={`/cranes/${crane.id}/live-drive-data`}
                            className="rounded-full bg-blue-500 px-4 py-2 font-bold text-white hover:bg-blue-700"
                        >
                            View Drives Live Data
                        </a>
                    </div>
                </div>

                {activeFaults.length > 0 && (
                    <div className="mb-4 rounded border border-red-300 bg-red-50 p-3 text-red-700">
                        <strong>⚠️ Fault Alert:</strong>
                        <ul className="mt-1 ml-5 list-disc">
                            {activeFaults.map((f, i) => (
                                <li key={i}>{f}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* TOP WIDGETS */}
                <div className="my-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="rounded border bg-gray-50 p-4">
                        <h3 className="mb-3 text-center text-sm font-bold">MOTION WISE UTILIZATION</h3>
                        <div className="mx-auto h-56 w-56">
                            <ResponsiveContainer>
                                <PieChart>
                                    <Pie data={utilization} dataKey="value" outerRadius={80}>
                                        {utilization.map((u) => (
                                            <Cell
                                                key={u.drive}
                                                fill={
                                                    {
                                                        MH: '#2563eb',
                                                        CT: '#f97316',
                                                        LT: '#9ca3af',
                                                        AH: '#eab308',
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

                    <div className="flex flex-col items-center justify-center rounded border bg-gray-50 p-6">
                        <h3 className="mb-3 text-sm font-bold">TOTAL POWER CONSUMPTION</h3>
                        <div className="text-5xl font-extrabold text-green-600">{dailyEnergy.total_kwh.toFixed(2)} kWh</div>
                    </div>

                    <div className="rounded border bg-gray-50 p-4">
                        <h3 className="mb-3 text-center text-sm font-bold">DRIVE WISE POWER CONSUMPTION</h3>
                        {utilization.map((u) => (
                            <div key={u.drive} className="flex justify-between">
                                <span>{u.drive}</span>
                                <span className="font-semibold text-green-600">{u.value.toFixed(2)} kWh</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* LINE GRAPH */}
                <div className="mt-6 rounded border bg-white p-4">
                    <h3 className="mb-4 text-sm font-bold">Total Power Consumption – Last 30 Days</h3>
                    <div className="h-[300px]">
                        <ResponsiveContainer>
                            <LineChart data={power30Days}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <Line dataKey="total_kwh" stroke="#16a34a" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* FAULT HISTORY */}
                <div className="mt-6 rounded border bg-white p-4">
                    <h3 className="mb-4 text-sm font-bold">Fault History</h3>

                    {/* FILTER */}
                    <div className="mb-3 flex gap-3">
                        <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="border px-2 py-1 text-sm" />
                        <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="border px-2 py-1 text-sm" />
                        <button onClick={() => fetchFaults(1)} className="rounded bg-blue-600 px-3 py-1 text-sm text-white">
                            Apply
                        </button>
                    </div>

                    {faults.length === 0 ? (
                        <p className="text-sm text-gray-500">No faults recorded.</p>
                    ) : (
                        <>
                            <table className="w-full border text-sm">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="border px-2 py-1">Time</th>
                                        <th className="border px-2 py-1">Motion</th>
                                        <th className="border px-2 py-1">Fault</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {faults.map((f, i) => (
                                        <tr key={i}>
                                            <td className="border px-2 py-1">{new Date(f.occurred_at).toLocaleString()}</td>
                                            <td className="border px-2 py-1">{f.motion}</td>
                                            <td className="border px-2 py-1 font-bold text-red-600">
                                                {f.fault_code} – {f.description}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {faultPagination && (
                                <div className="mt-4 flex justify-between text-sm">
                                    <span>
                                        Page {faultPagination.current_page} of {faultPagination.last_page}
                                    </span>
                                    <div className="space-x-2">
                                        <button
                                            disabled={!faultPagination.prev_page_url}
                                            onClick={() => fetchFaults(faultPage - 1)}
                                            className="rounded border px-3 py-1 disabled:opacity-50"
                                        >
                                            Prev
                                        </button>
                                        <button
                                            disabled={!faultPagination.next_page_url}
                                            onClick={() => fetchFaults(faultPage + 1)}
                                            className="rounded border px-3 py-1 disabled:opacity-50"
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
