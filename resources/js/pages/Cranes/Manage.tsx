import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import dayjs from 'dayjs';
import React, { useEffect, useState } from 'react';

type CraneForm = {
    id: number | null;
    name: string;
    identifier: string;
    gateway_serial: string;
    crane_serial: string;
    customer_name: string;
    plant_shop_name: string;
    crane_specification_tons: string;
    application_type: string;
    crane_duty: string;
    crane_location: string;
    overall_crane_life_hours: string;
    installation_date: string;
    commissioning_date: string;
    amc_type: string;
    amc_start_date: string;
    amc_end_date: string;
    preventive_maintenance_note: string;
};

type CraneRow = {
    id: number;
    name: string;
    identifier?: string | null;
    location?: string | null;
};

const emptyCraneForm: CraneForm = {
    id: null,
    name: '',
    identifier: '',
    gateway_serial: '',
    crane_serial: '',
    customer_name: '',
    plant_shop_name: '',
    crane_specification_tons: '',
    application_type: '',
    crane_duty: '',
    crane_location: '',
    overall_crane_life_hours: '',
    installation_date: '',
    commissioning_date: '',
    amc_type: '',
    amc_start_date: '',
    amc_end_date: '',
    preventive_maintenance_note: '',
};

export default function ManageCranes() {
    const [craneForm, setCraneForm] = useState<CraneForm>(emptyCraneForm);
    const [craneErrors, setCraneErrors] = useState<Record<string, string[]>>({});
    const [craneMessage, setCraneMessage] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [cranes, setCranes] = useState<CraneRow[]>([]);

    const fetchCranes = async () => {
        try {
            const res = await axios.get<CraneRow[]>('/api/cranes');
            setCranes(res.data);
        } catch (err) {
            console.error('fetch cranes error', err);
        }
    };

    useEffect(() => {
        fetchCranes();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setCraneForm((prev) => ({ ...prev, [name]: value }));
    };

    const resetForm = () => {
        setCraneForm(emptyCraneForm);
        setCraneErrors({});
        setCraneMessage(null);
    };

    const submitCrane = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setCraneErrors({});
        setCraneMessage(null);

        const payload = { ...craneForm };

        // fallback name if empty
        if (!payload.name) {
            payload.name = payload.crane_serial || `Crane ${Math.floor(Math.random() * 1000)}`;
        }

        // convert numeric field
        if (payload.overall_crane_life_hours === '') {
            (payload as any).overall_crane_life_hours = null;
        } else {
            (payload as any).overall_crane_life_hours = Number(payload.overall_crane_life_hours);
        }

        try {
            if (payload.id) {
                await axios.put(`/api/cranes/${payload.id}`, payload);
                setCraneMessage('Crane updated successfully.');
            } else {
                await axios.post('/api/cranes', payload);
                setCraneMessage('Crane created successfully.');
            }

            resetForm();
            fetchCranes();
        } catch (err: any) {
            if (err.response?.status === 422) {
                setCraneErrors(err.response.data.errors || {});
            } else {
                setCraneMessage('Failed to save crane.');
            }
        } finally {
            setSaving(false);
        }
    };

    const editCrane = async (row: CraneRow) => {
        try {
            const res = await axios.get(`/api/cranes/${row.id}`);
            const d = res.data;

            setCraneForm({
                id: d.id,
                name: d.name ?? '',
                identifier: d.identifier ?? '',
                gateway_serial: d.gateway_serial ?? '',
                crane_serial: d.crane_serial ?? '',
                customer_name: d.customer_name ?? '',
                plant_shop_name: d.plant_shop_name ?? '',
                crane_specification_tons: d.crane_specification_tons ?? '',
                application_type: d.application_type ?? '',
                crane_duty: d.crane_duty ?? '',
                crane_location: d.crane_location ?? '',
                overall_crane_life_hours: d.overall_crane_life_hours?.toString() ?? '',
                installation_date: d.installation_date ? dayjs(d.installation_date).format('YYYY-MM-DD') : '',
                commissioning_date: d.commissioning_date ? dayjs(d.commissioning_date).format('YYYY-MM-DD') : '',
                amc_type: d.amc_type ?? '',
                amc_start_date: d.amc_start_date ? dayjs(d.amc_start_date).format('YYYY-MM-DD') : '',
                amc_end_date: d.amc_end_date ? dayjs(d.amc_end_date).format('YYYY-MM-DD') : '',
                preventive_maintenance_note: d.preventive_maintenance_note ?? '',
            });
        } catch (err) {
            console.error('fetch crane details error', err);
        }
    };

    const deleteCrane = async (id: number) => {
        if (!confirm('Delete this crane?')) return;

        try {
            await axios.delete(`/api/cranes/${id}`);
            fetchCranes();
        } catch (err) {
            console.error('delete crane error', err);
        }
    };

    const renderError = (field: string) => craneErrors[field] && <p className="mt-1 text-xs text-red-600">{craneErrors[field][0]}</p>;

    return (
        <AppLayout>
            <Head title="Manage Cranes" />

            <div className="space-y-6 p-6">
                <h1 className="text-2xl font-bold">Manage Cranes</h1>

                {craneMessage && <div className="rounded border border-green-300 bg-green-50 px-4 py-2 text-sm text-green-800">{craneMessage}</div>}

                {/* Table */}
                <div className="rounded bg-white p-4 shadow">
                    <h2 className="mb-3 text-lg font-semibold">All Cranes</h2>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-2 text-left font-medium text-gray-600">ID</th>
                                    <th className="px-4 py-2 text-left font-medium text-gray-600">Name</th>
                                    <th className="px-4 py-2 text-left font-medium text-gray-600">Identifier</th>
                                    <th className="px-4 py-2 text-left font-medium text-gray-600">Location</th>
                                    <th className="px-4 py-2 text-left font-medium text-gray-600">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {cranes.map((r) => (
                                    <tr key={r.id}>
                                        <td className="px-4 py-2">{r.id}</td>
                                        <td className="px-4 py-2">{r.name}</td>
                                        <td className="px-4 py-2">{r.identifier}</td>
                                        <td className="px-4 py-2">{r.location}</td>
                                        <td className="space-x-2 px-4 py-2">
                                            <button type="button" onClick={() => editCrane(r)} className="rounded bg-yellow-400 px-2 py-1 text-xs">
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => deleteCrane(r.id)}
                                                className="rounded bg-red-500 px-2 py-1 text-xs text-white"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {cranes.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="px-4 py-4 text-center text-gray-500">
                                            No cranes added yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
