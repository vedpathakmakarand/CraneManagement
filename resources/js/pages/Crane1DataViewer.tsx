import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import dayjs from 'dayjs';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Crane 1 Data History',
        href: '/crane1-data-viewer',
    },
];

interface Props {
    savedData: any;
    selectedDate: string | null;
}

export default function Crane1DataViewer({ savedData, selectedDate }: Props) {
    console.log('Crane1 data:', savedData);

    const [dateFilter, setDateFilter] = useState(selectedDate || '');

    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newDate = e.target.value;
        setDateFilter(newDate);

        router.get('/crane1-data-viewer', { date: newDate }, { preserveState: true });
    };

    const handlePageChange = (url: string) => {
        router.visit(url, { preserveState: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Crane 1 Data History" />
            <div className="p-6">
                <h1 className="mb-4 text-2xl font-bold">Crane 1 Data History</h1>

                <div className="mb-4 flex items-center gap-4">
                    <label className="text-sm font-medium text-gray-700">
                        Filter by Date:
                        {/* <input type="date" value={date} onChange={handleDateChange} className="ml-2 rounded border px-2 py-1 text-sm" /> */}
                        <input
                            type="date"
                            value={dateFilter}
                            onChange={handleDateChange}
                            className="rounded border px-2 py-1 text-sm"
                        />
                    </label>
                </div>

                <div className="overflow-x-auto rounded border bg-white shadow">
                    <table className="min-w-full text-sm text-gray-800">
                        <thead>
                            <tr className="bg-gray-100 text-left">
                                <th className="px-4 py-4">Data Stored Timestamp</th>
                                <th className="px-4 py-4">Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {savedData.data.map((eachData) => (
                                <tr key={eachData.id} className="border-t">
                                    <td className="px-4 py-4">{dayjs(eachData.created_at).format('DD-MMM-YYYY -- HH:mm  A')}</td>
                                    <td className="px-4 py-4">
                                        <Link
                                            href={`/crane1-data-viewer/${eachData.id}`}
                                            className="border border-blue-500 bg-transparent px-4 py-2 font-semibold text-blue-700 hover:border-transparent hover:bg-blue-500 hover:text-white"
                                        >
                                            View Data
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="v-screen flex items-center justify-center py-4">
                    {savedData.links.map((link) =>
                        link.url ? (
                            <Link
                                key={link.label}
                                href={link.url}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                                className={`mx-1 rounded border px-3 ${link.active ? 'font-bold text-blue-500' : ''}`}
                            />
                        ) : (
                            <span key={link.label} dangerouslySetInnerHTML={{ __html: link.label }} className="mx-1 p-1 text-slate-300"></span>
                        ),
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
