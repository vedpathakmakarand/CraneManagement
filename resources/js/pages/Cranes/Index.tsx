import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';

type CraneItem = {
    id: number;
    name: string;
    identifier?: string | null;
    location?: string | null;
    online?: boolean;
};

type Props = {
    cranes: CraneItem[];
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
];

export default function CranesIndex({ cranes }: Props) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Crane live data" />
            <div className="p-6">
                <h1 className="mb-4 text-2xl font-bold">Crane List</h1>

                <div className="overflow-hidden rounded bg-white shadow">
                    <table className="min-w-full divide-y">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-2 text-left text-sm">Name</th>
                                <th className="px-4 py-2 text-left text-sm">Identifier</th>
                                <th className="px-4 py-2 text-left text-sm">Location</th>
                                <th className="px-4 py-2 text-left text-sm">Status</th>
                                <th className="px-4 py-2 text-right text-sm">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y bg-white">
                            {cranes.map((c) => (
                                <tr key={c.id}>
                                    <td className="px-4 py-3">{c.name}</td>
                                    <td className="px-4 py-3">{c.identifier}</td>
                                    <td className="px-4 py-3">{c.location}</td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`inline-flex items-center gap-2 rounded-full px-2 py-1 text-xs font-semibold ${
                                                c.online ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                            }`}
                                        >
                                            <span className={`h-2 w-2 rounded-full ${c.online ? 'bg-green-600' : 'bg-red-600'}`}></span>
                                            {c.online ? 'Online' : 'Offline'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <Link href={`/cranes/${c.id}/live`} className="mr-2 rounded bg-blue-600 px-3 py-1 text-sm text-white">
                                            View Live
                                        </Link>
                                        <Link href={`/cranes/${c.id}/history`} className="rounded border px-3 py-1 text-sm">
                                            View History
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AppLayout>
    );
}
