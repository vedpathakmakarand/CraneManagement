// resources/js/Pages/SystemDetails/Edit.tsx
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import dayjs from 'dayjs';
import React, { useEffect, useState } from 'react';

type SystemDetail = {
    gateway_serial?: string;
    crane_serial?: string;
    customer_name?: string;
    plant_shop_name?: string;
    crane_specification_tons?: string;
    application_type?: string;
    crane_duty?: string;
    crane_location?: string;
    overall_crane_life_hours?: number | null;
    installation_date?: string;
    commissioning_date?: string;
    amc_type?: string;
    amc_start_date?: string;
    amc_end_date?: string;
    preventive_maintenance_note?: string;
};

type CraneRow = {
    id: number;
    name: string;
    identifier?: string;
    location?: string;
};

type Props = {
    systemDetail?: SystemDetail | null;
};

export default function SystemDetailsEdit({ systemDetail }: Props) {
    // System detail form (existing)
    const initialSystem: SystemDetail = {
        gateway_serial: systemDetail?.gateway_serial ?? '',
        crane_serial: systemDetail?.crane_serial ?? '',
        customer_name: systemDetail?.customer_name ?? '',
        plant_shop_name: systemDetail?.plant_shop_name ?? '',
        crane_specification_tons: systemDetail?.crane_specification_tons ?? '',
        application_type: systemDetail?.application_type ?? '',
        crane_duty: systemDetail?.crane_duty ?? '',
        crane_location: systemDetail?.crane_location ?? '',
        overall_crane_life_hours: systemDetail?.overall_crane_life_hours ?? null,
        installation_date: systemDetail?.installation_date ? dayjs(systemDetail.installation_date).format('YYYY-MM-DD') : '',
        commissioning_date: systemDetail?.commissioning_date ? dayjs(systemDetail.commissioning_date).format('YYYY-MM-DD') : '',
        amc_type: systemDetail?.amc_type ?? '',
        amc_start_date: systemDetail?.amc_start_date ? dayjs(systemDetail.amc_start_date).format('YYYY-MM-DD') : '',
        amc_end_date: systemDetail?.amc_end_date ? dayjs(systemDetail.amc_end_date).format('YYYY-MM-DD') : '',
        preventive_maintenance_note: systemDetail?.preventive_maintenance_note ?? '',
    };

    const [systemForm, setSystemForm] = useState<SystemDetail>(initialSystem);
    const [systemErrors, setSystemErrors] = useState<any>({});
    const [savingSystem, setSavingSystem] = useState(false);
    const [systemMessage, setSystemMessage] = useState<string | null>(null);

    // Crane management form (uses same fields so crane can store system-like metadata)
    const emptyCraneForm = {
        id: null as number | null,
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

    const [craneForm, setCraneForm] = useState(emptyCraneForm);
    const [craneErrors, setCraneErrors] = useState<any>({});
    const [craneMessage, setCraneMessage] = useState<string | null>(null);
    const [cranes, setCranes] = useState<CraneRow[]>([]);

    // fetch crane list
    const fetchCranes = async () => {
        try {
            const res = await axios.get('/api/cranes'); // expects JSON list
            setCranes(res.data);
        } catch (err) {
            console.error('fetch cranes error', err);
        }
    };

    useEffect(() => {
        fetchCranes();
    }, []);

    // System details submit
    const submitSystem = async (e: React.FormEvent) => {
        e.preventDefault();
        setSavingSystem(true);
        setSystemErrors({});
        setSystemMessage(null);
        try {
            await axios.post('/system-details', systemForm); // existing route
            setSystemMessage('Saved system details.');
        } catch (err: any) {
            if (err.response?.status === 422) setSystemErrors(err.response.data.errors || {});
            else setSystemMessage('Failed to save system details.');
        } finally {
            setSavingSystem(false);
        }
    };

    // Crane create / update
    const submitCrane = async (e: React.FormEvent) => {
        e.preventDefault();
        setCraneErrors({});
        setCraneMessage(null);

        const payload = { ...craneForm };
        // derive minimal crane name if blank
        if (!payload.name) payload.name = payload.crane_serial || `Crane ${Math.floor(Math.random() * 1000)}`;

        try {
            if (craneForm.id) {
                // update
                await axios.put(`/api/cranes/${craneForm.id}`, payload);
                setCraneMessage('Crane updated.');
            } else {
                // create
                await axios.post('/api/cranes', payload);
                setCraneMessage('Crane created.');
            }
            setCraneForm(emptyCraneForm);
            fetchCranes();
        } catch (err: any) {
            if (err.response?.status === 422) {
                setCraneErrors(err.response.data.errors || {});
            } else {
                setCraneMessage('Failed to save crane.');
                console.error(err);
            }
        }
    };

    const editCrane = (row: CraneRow) => {
        // fetch full crane detail (including system-like fields) from backend
        axios
            .get(`/api/cranes/${row.id}`)
            .then((res) => {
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
                    overall_crane_life_hours: d.overall_crane_life_hours ?? '',
                    installation_date: d.installation_date ? dayjs(d.installation_date).format('YYYY-MM-DD') : '',
                    commissioning_date: d.commissioning_date ? dayjs(d.commissioning_date).format('YYYY-MM-DD') : '',
                    amc_type: d.amc_type ?? '',
                    amc_start_date: d.amc_start_date ? dayjs(d.amc_start_date).format('YYYY-MM-DD') : '',
                    amc_end_date: d.amc_end_date ? dayjs(d.amc_end_date).format('YYYY-MM-DD') : '',
                    preventive_maintenance_note: d.preventive_maintenance_note ?? '',
                });
            })
            .catch((err) => console.error('fetch crane details error', err));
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

    return (
        <AppLayout>
            <Head title="System Details & Crane Management" />
            <div className="mx-auto max-w-6xl space-y-6 p-6">
                <h1 className="text-2xl font-bold">System Details</h1>

                {/* System details form (existing) */}
                <form onSubmit={submitSystem} className="rounded bg-white p-4 shadow">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <label>
                            <div className="text-sm font-medium text-gray-700">Gateway serial number</div>
                            <input
                                name="gateway_serial"
                                value={systemForm.gateway_serial || ''}
                                onChange={(e) => setSystemForm({ ...systemForm, gateway_serial: e.target.value })}
                                className="mt-1 w-full rounded border px-3 py-2"
                            />
                            {systemErrors.gateway_serial && <p className="text-xs text-red-600">{systemErrors.gateway_serial[0]}</p>}
                        </label>

                        <label>
                            <div className="text-sm font-medium text-gray-700">Crane serial number</div>
                            <input
                                name="crane_serial"
                                value={systemForm.crane_serial || ''}
                                onChange={(e) => setSystemForm({ ...systemForm, crane_serial: e.target.value })}
                                className="mt-1 w-full rounded border px-3 py-2"
                            />
                        </label>

                        <label className="sm:col-span-2">
                            <div className="text-sm font-medium text-gray-700">Customer name</div>
                            <input
                                name="customer_name"
                                value={systemForm.customer_name || ''}
                                onChange={(e) => setSystemForm({ ...systemForm, customer_name: e.target.value })}
                                className="mt-1 w-full rounded border px-3 py-2"
                            />
                        </label>

                        {/* other fields... keep same layout as earlier system detail form */}
                        <label>
                            <div className="text-sm font-medium text-gray-700">Plant / Shop name</div>
                            <input
                                name="plant_shop_name"
                                value={systemForm.plant_shop_name || ''}
                                onChange={(e) => setSystemForm({ ...systemForm, plant_shop_name: e.target.value })}
                                className="mt-1 w-full rounded border px-3 py-2"
                            />
                        </label>

                        <label>
                            <div className="text-sm font-medium text-gray-700">Crane Specification (Tons)</div>
                            <input
                                name="crane_specification_tons"
                                value={systemForm.crane_specification_tons || ''}
                                onChange={(e) => setSystemForm({ ...systemForm, crane_specification_tons: e.target.value })}
                                className="mt-1 w-full rounded border px-3 py-2"
                            />
                        </label>

                        <label>
                            <div className="text-sm font-medium text-gray-700">Application type</div>
                            <input
                                name="application_type"
                                value={systemForm.application_type || ''}
                                onChange={(e) => setSystemForm({ ...systemForm, application_type: e.target.value })}
                                className="mt-1 w-full rounded border px-3 py-2"
                            />
                        </label>

                        <label>
                            <div className="text-sm font-medium text-gray-700">Crane Duty</div>
                            <input
                                name="crane_duty"
                                value={systemForm.crane_duty || ''}
                                onChange={(e) => setSystemForm({ ...systemForm, crane_duty: e.target.value })}
                                className="mt-1 w-full rounded border px-3 py-2"
                            />
                        </label>

                        <label>
                            <div className="text-sm font-medium text-gray-700">Crane location with company (Bay No)</div>
                            <input
                                name="crane_location"
                                value={systemForm.crane_location || ''}
                                onChange={(e) => setSystemForm({ ...systemForm, crane_location: e.target.value })}
                                className="mt-1 w-full rounded border px-3 py-2"
                            />
                        </label>

                        <label>
                            <div className="text-sm font-medium text-gray-700">Overall crane life in hours</div>
                            <input
                                name="overall_crane_life_hours"
                                type="number"
                                min="0"
                                value={systemForm.overall_crane_life_hours ?? ''}
                                onChange={(e) => setSystemForm({ ...systemForm, overall_crane_life_hours: Number(e.target.value) })}
                                className="mt-1 w-full rounded border px-3 py-2"
                            />
                        </label>

                        <label>
                            <div className="text-sm font-medium text-gray-700">Installation date</div>
                            <input
                                name="installation_date"
                                type="date"
                                value={systemForm.installation_date ?? ''}
                                onChange={(e) => setSystemForm({ ...systemForm, installation_date: e.target.value })}
                                className="mt-1 w-full rounded border px-3 py-2"
                            />
                        </label>

                        <label>
                            <div className="text-sm font-medium text-gray-700">Commissioning date</div>
                            <input
                                name="commissioning_date"
                                type="date"
                                value={systemForm.commissioning_date ?? ''}
                                onChange={(e) => setSystemForm({ ...systemForm, commissioning_date: e.target.value })}
                                className="mt-1 w-full rounded border px-3 py-2"
                            />
                        </label>

                        <label>
                            <div className="text-sm font-medium text-gray-700">AMC type</div>
                            <input
                                name="amc_type"
                                value={systemForm.amc_type ?? ''}
                                onChange={(e) => setSystemForm({ ...systemForm, amc_type: e.target.value })}
                                className="mt-1 w-full rounded border px-3 py-2"
                            />
                        </label>

                        <label>
                            <div className="text-sm font-medium text-gray-700">AMC start date</div>
                            <input
                                name="amc_start_date"
                                type="date"
                                value={systemForm.amc_start_date ?? ''}
                                onChange={(e) => setSystemForm({ ...systemForm, amc_start_date: e.target.value })}
                                className="mt-1 w-full rounded border px-3 py-2"
                            />
                        </label>

                        <label>
                            <div className="text-sm font-medium text-gray-700">AMC end date</div>
                            <input
                                name="amc_end_date"
                                type="date"
                                value={systemForm.amc_end_date ?? ''}
                                onChange={(e) => setSystemForm({ ...systemForm, amc_end_date: e.target.value })}
                                className="mt-1 w-full rounded border px-3 py-2"
                            />
                        </label>
                    </div>

                    <label className="mt-4 block">
                        <div className="text-sm font-medium text-gray-700">Preventive maintenance schedule note</div>
                        <textarea
                            name="preventive_maintenance_note"
                            value={systemForm.preventive_maintenance_note ?? ''}
                            onChange={(e) => setSystemForm({ ...systemForm, preventive_maintenance_note: e.target.value })}
                            className="mt-1 h-28 w-full rounded border px-3 py-2"
                        />
                    </label>

                    <div className="mt-4 flex items-center gap-3">
                        <button
                            type="submit"
                            disabled={savingSystem}
                            className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-60"
                        >
                            {savingSystem ? 'Saving...' : 'Save System Details'}
                        </button>

                        <button type="button" onClick={() => setSystemForm(initialSystem)} className="rounded border px-4 py-2">
                            Reset
                        </button>
                    </div>
                </form>

                {/* ---------- Crane management form ---------- */}
                <div className="space-y-4">
                    <h2 className="text-xl font-semibold">Manage Cranes</h2>

                    <form onSubmit={submitCrane} className="rounded bg-white p-4 shadow">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <label>
                                <div className="text-sm font-medium text-gray-700">Crane Name</div>
                                <input
                                    name="name"
                                    value={craneForm.name}
                                    onChange={(e) => setCraneForm({ ...craneForm, name: e.target.value })}
                                    className="mt-1 w-full rounded border px-3 py-2"
                                />
                            </label>

                            <label>
                                <div className="text-sm font-medium text-gray-700">Identifier (identifier used in API)</div>
                                <input
                                    name="identifier"
                                    value={craneForm.identifier}
                                    onChange={(e) => setCraneForm({ ...craneForm, identifier: e.target.value })}
                                    className="mt-1 w-full rounded border px-3 py-2"
                                />
                            </label>

                            <label>
                                <div className="text-sm font-medium text-gray-700">Location</div>
                                <input
                                    name="location"
                                    value={craneForm.crane_location}
                                    onChange={(e) => setCraneForm({ ...craneForm, crane_location: e.target.value })}
                                    className="mt-1 w-full rounded border px-3 py-2"
                                />
                            </label>

                            {/* Use the rest of system-like fields for crane metadata */}
                            <label>
                                <div className="text-sm font-medium text-gray-700">Gateway serial number</div>
                                <input
                                    name="gateway_serial"
                                    value={craneForm.gateway_serial}
                                    onChange={(e) => setCraneForm({ ...craneForm, gateway_serial: e.target.value })}
                                    className="mt-1 w-full rounded border px-3 py-2"
                                />
                            </label>

                            <label>
                                <div className="text-sm font-medium text-gray-700">Crane serial number</div>
                                <input
                                    name="crane_serial"
                                    value={craneForm.crane_serial}
                                    onChange={(e) => setCraneForm({ ...craneForm, crane_serial: e.target.value })}
                                    className="mt-1 w-full rounded border px-3 py-2"
                                />
                            </label>

                            {/* you can add more system-like fields here if needed */}
                            <label>
                                <div className="text-sm font-medium text-gray-700">Overall crane life in hours</div>
                                <input
                                    name="overall_crane_life_hours"
                                    type="number"
                                    min="0"
                                    value={craneForm.overall_crane_life_hours as any}
                                    onChange={(e) => setCraneForm({ ...craneForm, overall_crane_life_hours: e.target.value })}
                                    className="mt-1 w-full rounded border px-3 py-2"
                                />
                            </label>

                            <label>
                                <div className="text-sm font-medium text-gray-700">Installation date</div>
                                <input
                                    name="installation_date"
                                    type="date"
                                    value={craneForm.installation_date}
                                    onChange={(e) => setCraneForm({ ...craneForm, installation_date: e.target.value })}
                                    className="mt-1 w-full rounded border px-3 py-2"
                                />
                            </label>

                            <label>
                                <div className="text-sm font-medium text-gray-700">Preventive maintenance schedule note</div>
                                <textarea
                                    name="preventive_maintenance_note"
                                    value={craneForm.preventive_maintenance_note}
                                    onChange={(e) => setCraneForm({ ...craneForm, preventive_maintenance_note: e.target.value })}
                                    className="mt-1 h-20 w-full rounded border px-3 py-2"
                                />
                            </label>
                        </div>

                        <div className="mt-4 flex items-center gap-3">
                            <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
                                {craneForm.id ? 'Update Crane' : 'Create Crane'}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setCraneForm(emptyCraneForm);
                                    setCraneErrors({});
                                    setCraneMessage(null);
                                }}
                                className="rounded border px-4 py-2"
                            >
                                Reset
                            </button>
                        </div>
                        {craneMessage && <div className="mt-2 text-sm text-green-700">{craneMessage}</div>}
                        {Object.keys(craneErrors || {}).length > 0 && <div className="mt-2 text-sm text-red-700">Please fix errors in the form.</div>}
                    </form>

                    {/* Crane table */}
                    <div className="rounded bg-white p-4 shadow">
                        <h3 className="mb-3 text-lg font-semibold">Cranes</h3>
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-sm">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="px-3 py-2 text-left">ID</th>
                                        <th className="px-3 py-2 text-left">Name</th>
                                        <th className="px-3 py-2 text-left">Identifier</th>
                                        <th className="px-3 py-2 text-left">Location</th>
                                        <th className="px-3 py-2 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {cranes.map((r) => (
                                        <tr key={r.id} className="border-t hover:bg-gray-50">
                                            <td className="px-3 py-2">{r.id}</td>
                                            <td className="px-3 py-2">{r.name}</td>
                                            <td className="px-3 py-2">{r.identifier}</td>
                                            <td className="px-3 py-2">{r.location}</td>
                                            <td className="px-3 py-2 text-right">
                                                <button onClick={() => editCrane(r)} className="mr-2 rounded bg-yellow-400 px-2 py-1 text-xs">
                                                    Edit
                                                </button>
                                                <button onClick={() => deleteCrane(r.id)} className="rounded bg-red-500 px-2 py-1 text-xs text-white">
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
