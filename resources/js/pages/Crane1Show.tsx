import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import dayjs from 'dayjs';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
    {
        title: 'Crane 1 Data History',
        href: '/crane1-data-viewer',
    },
    {
        title: 'Crane 1 Saved Data',
        href: '/crane1-data-viewer',
    },
];

export default function Crane1Show({ groupedData, recordId, recordDate }) {
    const groupNames = {
        MH: 'Main Hoist',
        CT: 'Cross Travel',
        LT: 'Long Travel',
        AH: 'Auxiliary Hoist',
    };

    //console.log(groupedData);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Live Data" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="min-h-screen bg-gray-50 p-6">
                    <h1 className="mb-6 text-center text-2xl font-bold">
                        {/* Data Saved at: {dayjs(recordDate).format('DD-MMM-YYYY HH:mm  A')} */}
                        Data Saved at: {recordDate}
                    </h1>

                <div className="flex py-4 w-full justify-end">
                    <a href={`/crane1-data-viewer/export/${recordId}`}  className="bg-transparent hover:bg-blue-500 text-blue-700 font-semibold hover:text-white py-2 px-4 border border-blue-500 hover:border-transparent float-right">
                        Download CSV
                    </a>
                </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        {Object.entries(groupedData).map(([prefix, items]) => (
                            <div key={prefix} className="rounded-2xl bg-white p-6 shadow-md">
                                <h2 className="mb-4 text-xl font-semibold text-blue-600">{groupNames[prefix] || prefix}</h2>
                                <ul className="space-y-2 text-sm">
                                    {Object.entries(items).map(([key, value]) => (
                                        <li key={key} className="flex justify-between border-b py-1">
                                            <span className="capitalize">{key.replace(/_/g, ' ')}</span>
                                            <span className="font-mono">{value}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
