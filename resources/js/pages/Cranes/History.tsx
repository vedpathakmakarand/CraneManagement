// resources/js/Pages/Cranes/History.tsx
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import dayjs from 'dayjs';
import React, { useEffect, useState } from 'react';

type Crane = { id: number; name: string; identifier?: string };

type Props = { crane: Crane };

type RecordRow = {
    id: number;
    data: Record<string, any>;
    created_at: string;
};

type PaginatedRecords = {
    data: RecordRow[];
    current_page?: number;
    last_page?: number;
    prev_page_url?: string | null;
    next_page_url?: string | null;
    total?: number;
};

export default function CraneHistory({ crane }: Props) {
    const [page, setPage] = useState(1);
    const [date, setDate] = useState('');

    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    const [records, setRecords] = useState<PaginatedRecords>({
        data: [],
    });

    const fetch = async (p = 1, d = '') => {
        try {
            const res = await axios.get(`/api/cranes/${crane.id}/history`, {
                params: { page: p, date: d, per_page: 10 },
            });

            const payload = res.data;

            // ✅ Make sure data exists
            const rows: RecordRow[] = Array.isArray(payload.data) ? payload.data : [];

            // ✅ FORCE sort by created_at (newest first)
            const sortedRows = [...rows].sort((a, b) => {
                const aTime = dayjs(a.created_at).valueOf();
                const bTime = dayjs(b.created_at).valueOf();
                return bTime - aTime; // DESC
            });

            setRecords({
                ...payload,
                data: sortedRows,
            });

            setPage(p);
        } catch (err) {
            console.error('history fetch error', err);
        }
    };

    useEffect(() => {
        fetch(1, '');
    }, []);

    const onDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setDate(val);
        fetch(1, val);
    };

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
            title: `${crane.name} data history`,
            href: '/cranes',
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`${crane.name} History`} />
            <div className="p-6">
                <h1 className="mb-4 text-2xl font-bold">{crane.name} — History</h1>

                {/* Date sort column start*/}

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-medium text-gray-600">Filter by date:</label>
                        <input type="date" value={date} onChange={onDateChange} className="rounded border px-2 py-1 text-sm" />
                    </div>
                    <div className="mb-4 flex flex-wrap items-end gap-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-600">From</label>
                            <input
                                type="date"
                                value={fromDate}
                                onChange={(e) => setFromDate(e.target.value)}
                                className="rounded border px-2 py-1 text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-gray-600">To</label>
                            <input
                                type="date"
                                value={toDate}
                                onChange={(e) => setToDate(e.target.value)}
                                className="rounded border px-2 py-1 text-sm"
                            />
                        </div>

                        <button
                            type="button"
                            disabled={!fromDate || !toDate}
                            onClick={() => {
                                const url = `/api/cranes/${crane.id}/history/export` + `?from=${fromDate}&to=${toDate}`;
                                window.open(url, '_blank');
                            }}
                            className="rounded bg-green-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                        >
                            Export Date Range
                        </button>
                    </div>
                </div>

                {/* Date sort column end*/}

                <div className="overflow-x-auto rounded border bg-white shadow">
                    <table className="min-w-full text-sm">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="px-4 py-2 text-left">Timestamp</th>
                                <th className="px-4 py-2 text-left">MH_Drive_status</th>
                                <th className="px-4 py-2 text-left">CT_Drive_status</th>
                                <th className="px-4 py-2 text-left">LT_Drive_status</th>
                                <th className="px-4 py-2 text-left">AH_Drive_status</th>
                                <th className="px-4 py-2 text-left">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {records.data.map((row) => (
                                <tr key={row.id} className="border-t">
                                    <td className="px-3 py-2 text-sm text-gray-700">{dayjs(row.created_at).format('YYYY-MM-DD HH:mm:ss')}</td>
                                    <td className="px-4 py-2">{row.data.MH_Drive_status}</td>
                                    <td className="px-4 py-2">{row.data.CT_Drive_status}</td>
                                    <td className="px-4 py-2">{row.data.LT_Drive_status}</td>
                                    <td className="px-4 py-2">{row.data.AH_Drive_status}</td>
                                    <td className="px-3 py-2 text-sm">
                                        <button
                                            type="button"
                                            onClick={() => window.open(`/api/crane-history/${row.id}/export`, '_blank')}
                                            className="inline-flex items-center gap-1 rounded bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700"
                                        >
                                            ⬇ Export
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {records.data.length === 0 && (
                                <tr>
                                    <td className="px-3 py-4 text-center text-sm text-gray-500" colSpan={5}>
                                        No history records found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="mt-4 flex justify-center gap-2">
                    {records.prev_page_url && (
                        <button onClick={() => fetch(page - 1, date)} className="rounded bg-blue-500 px-3 py-1 text-white">
                            Previous
                        </button>
                    )}
                    <span className="px-3 py-1 text-sm text-gray-700">Page {page}</span>
                    {records.next_page_url && (
                        <button onClick={() => fetch(page + 1, date)} className="rounded bg-blue-500 px-3 py-1 text-white">
                            Next
                        </button>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
