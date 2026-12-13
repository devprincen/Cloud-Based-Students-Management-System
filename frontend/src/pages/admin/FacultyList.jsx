// src/pages/admin/FacultyList.jsx
// Admin sees all faculty, searches, filters by status, edits, activates / deactivates and deletes them.
// "Account" shows who has already created a login.
// CHANGED: Employee ID column, Edit button, Delete button with a confirm popup, search by Employee ID.
//
// NOTE: this imports the axios instance from '../../services/api'.
// If your axios file has a different name or folder, change that one import line.

import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Breadcrumb from '../../components/common/Breadcrumb';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import ConfirmModal from '../../components/common/ConfirmModal';
import { CapIcon, CheckIcon, ClockIcon, PlusIcon, SearchIcon, UsersIcon } from '../../components/common/Icons';
import { avatarTone, cardClass, errorText, initialsOf, inputClass, primaryBtn } from '../../components/common/ui';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

const TABS = [
    { value: '', label: 'All' },
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
];

function FacultyList() {
    const navigate = useNavigate();
    const showToast = useToast();

    const [faculty, setFaculty] = useState([]);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // CHANGED: the person the admin is about to delete (null = popup closed)
    const [toDelete, setToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const res = await api.get('/faculty', {
                params: { search: search.trim() || undefined, status: status || undefined },
            });
            setFaculty(res.data);
        } catch (err) {
            setError(errorText(err, 'Faculty could not be loaded. Please try again.'));
        } finally {
            setLoading(false);
        }
    }, [search, status]);

    // Reload 350ms after the admin stops typing / changes the tab
    useEffect(() => {
        const timer = setTimeout(load, 350);
        return () => clearTimeout(timer);
    }, [load]);

    const toggleStatus = async (person) => {
        const next = person.status === 'active' ? 'inactive' : 'active';
        try {
            await api.put(`/faculty/${person.id}`, { status: next });
            showToast('success', `${person.name} is now ${next}`);
            load();
        } catch (err) {
            showToast('error', errorText(err));
        }
    };

    // CHANGED (NEW): delete after the admin confirms in the popup
    const confirmDelete = async () => {
        if (!toDelete) return;
        setDeleting(true);
        try {
            await api.delete(`/faculty/${toDelete.id}`);
            showToast('success', `${toDelete.name} was deleted`);
            setToDelete(null);
            load();
        } catch (err) {
            showToast('error', errorText(err));
            setToDelete(null);
        } finally {
            setDeleting(false);
        }
    };

    const registered = faculty.filter((f) => f.has_account).length;
    const pending = faculty.filter((f) => f.status === 'active' && !f.has_account).length;

    return (
        <Layout>
            <Breadcrumb
                trail={[{ label: 'Dashboard', onClick: () => navigate('/admin') }]}
                current="Faculty"
                onHome={() => navigate('/admin')}
                action={
                    <button type="button" onClick={() => navigate('/admin/faculty/add')} className={`${primaryBtn} shine-hover`}>
                        <PlusIcon className="h-4 w-4" />
                        Add Faculty
                    </button>
                }
            />

            <PageHeader
                icon={<CapIcon className="h-8 w-8" />}
                title="Faculty"
                subtitle="Add teachers, see who has registered and manage their access."
            />

            <div className="stagger mb-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
                <StatCard label="Total Faculty" value={faculty.length} tone="violet" loading={loading}
                    icon={<UsersIcon className="h-6 w-6" />} />
                <StatCard label="Registered" value={registered} tone="emerald" loading={loading} hint="Already created a login"
                    icon={<CheckIcon className="h-6 w-6" />} />
                <StatCard label="Pending" value={pending} tone="amber" loading={loading} hint="Yet to register"
                    icon={<ClockIcon className="h-6 w-6" />} />
            </div>

            <div className={`${cardClass} overflow-hidden`}>
                {/* search + status tabs */}
                <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-5">
                    <div className="relative min-w-[240px] flex-1">
                        <SearchIcon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by name, email, department or employee ID"
                            className={`${inputClass} pl-11`}
                        />
                    </div>
                    <div className="flex rounded-xl bg-slate-100 p-1">
                        {TABS.map((tab) => (
                            <button
                                key={tab.label}
                                type="button"
                                onClick={() => setStatus(tab.value)}
                                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${status === tab.value ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {error && (
                    <div className="m-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
                )}

                {loading ? (
                    <div className="py-16 text-center text-sm text-slate-400">Loading faculty...</div>
                ) : faculty.length === 0 ? (
                    <div className="py-16 text-center">
                        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                            <CapIcon className="h-6 w-6" />
                        </div>
                        <p className="font-medium text-slate-700">No faculty found</p>
                        <p className="mt-1 text-sm text-slate-400">
                            {search || status ? 'Try changing the search or filter.' : 'Add your first faculty member to get started.'}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    <th className="px-6 py-3.5">Faculty</th>
                                    <th className="px-6 py-3.5">Employee ID</th>
                                    <th className="px-6 py-3.5">Department</th>
                                    <th className="px-6 py-3.5">Account</th>
                                    <th className="px-6 py-3.5">Status</th>
                                    <th className="px-6 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {faculty.map((person) => {
                                    const [first, ...rest] = String(person.name).split(' ');
                                    return (
                                        <tr key={person.id} className="transition hover:bg-blue-50/40">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold ${avatarTone(person.id)}`}>
                                                        {initialsOf(first, rest[rest.length - 1])}
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-slate-900">{person.name}</p>
                                                        <p className="text-xs text-slate-400">{person.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="rounded-lg bg-blue-50 px-2.5 py-1 font-mono text-xs font-medium text-blue-700">
                                                    {person.employee_id || '-'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="text-slate-700">{person.department || '-'}</p>
                                                {person.designation && <p className="text-xs text-slate-400">{person.designation}</p>}
                                            </td>
                                            <td className="px-6 py-4">
                                                {person.has_account ? (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                        Registered
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                                                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                                                        Pending
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${person.status === 'active' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600'
                                                        }`}
                                                >
                                                    {person.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-end gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => navigate(`/admin/faculty/${person.id}/edit`)}
                                                        className="rounded-lg px-3 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleStatus(person)}
                                                        className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                                                    >
                                                        {person.status === 'active' ? 'Deactivate' : 'Activate'}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setToDelete(person)}
                                                        className="rounded-lg px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {!loading && faculty.length > 0 && (
                    <div className="border-t border-slate-100 px-6 py-3 text-xs text-slate-500">
                        Showing {faculty.length} faculty member{faculty.length !== 1 && 's'}
                    </div>
                )}
            </div>

            {/* CHANGED (NEW): delete confirmation popup */}
            <ConfirmModal
                open={Boolean(toDelete)}
                title="Delete this faculty member?"
                message={
                    toDelete
                        ? `${toDelete.name} (${toDelete.employee_id || toDelete.email}) and their login account will be removed permanently. This cannot be undone.`
                        : ''
                }
                confirmLabel="Yes, delete"
                loading={deleting}
                onConfirm={confirmDelete}
                onCancel={() => setToDelete(null)}
            />
        </Layout>
    );
}

export default FacultyList;