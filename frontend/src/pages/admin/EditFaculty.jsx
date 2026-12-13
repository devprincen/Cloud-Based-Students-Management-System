// src/pages/admin/EditFaculty.jsx
// NEW FILE: the admin edits / updates a faculty member, or deletes them.
// The Employee ID and the email are shown but cannot be changed (they identify the person and their login).
//
// NOTE: this imports the axios instance from '../../services/api'.
// If your axios file has a different name or folder, change that one import line.

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Breadcrumb from '../../components/common/Breadcrumb';
import PageHeader from '../../components/common/PageHeader';
import FormField from '../../components/common/FormField';
import ConfirmModal from '../../components/common/ConfirmModal';
import {
    ArrowLeftIcon,
    BuildingIcon,
    CapIcon,
    EditIcon,
    IdCardIcon,
    MailIcon,
    PhoneIcon,
    TrashIcon,
    UserIcon,
} from '../../components/common/Icons';
import { cardClass, errorText, ghostBtn, inputClass, primaryBtn } from '../../components/common/ui';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

const readOnlyClass = `${inputClass} pl-11 cursor-not-allowed bg-slate-50 text-slate-500`;

function EditFaculty() {
    const { id } = useParams();
    const navigate = useNavigate();
    const showToast = useToast();

    const [person, setPerson] = useState(null); // the loaded record (read-only parts)
    const [form, setForm] = useState({ name: '', phone: '', department: '', designation: '' });
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        const load = async () => {
            try {
                const res = await api.get(`/faculty/${id}`);
                setPerson(res.data);
                setForm({
                    name: res.data.name || '',
                    phone: res.data.phone || '',
                    department: res.data.department || '',
                    designation: res.data.designation || '',
                });
            } catch (err) {
                setLoadError(errorText(err, 'Faculty details could not be loaded.'));
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id]);

    const goBack = () => navigate('/admin/faculty');
    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSave = async (e) => {
        e.preventDefault();
        setError('');

        if (form.name.trim().length < 2) {
            setError('Please enter the full name of the faculty member.');
            return;
        }

        setSaving(true);
        try {
            await api.put(`/faculty/${id}`, {
                name: form.name.trim(),
                phone: form.phone.trim(),
                department: form.department.trim(),
                designation: form.designation.trim(),
            });
            showToast('success', 'Faculty updated successfully');
            goBack();
        } catch (err) {
            setError(errorText(err));
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await api.delete(`/faculty/${id}`);
            showToast('success', `${person?.name || 'Faculty'} was deleted`);
            goBack();
        } catch (err) {
            showToast('error', errorText(err));
            setConfirmOpen(false);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <Layout>
            <Breadcrumb
                trail={[
                    { label: 'Dashboard', onClick: () => navigate('/admin') },
                    { label: 'Faculty', onClick: goBack },
                ]}
                current="Edit Faculty"
                onHome={() => navigate('/admin')}
                action={
                    <button type="button" onClick={goBack} className={ghostBtn}>
                        <ArrowLeftIcon className="h-4 w-4" />
                        Back to Faculty
                    </button>
                }
            />

            <PageHeader
                icon={<EditIcon className="h-8 w-8" />}
                title="Edit Faculty"
                subtitle="Update the details of this faculty member."
            />

            {loading ? (
                <div className={`${cardClass} py-16 text-center text-sm text-slate-400`}>Loading faculty...</div>
            ) : loadError ? (
                <div className={`${cardClass} py-16 text-center`}>
                    <p className="text-sm text-red-600">{loadError}</p>
                    <button type="button" onClick={goBack} className="mt-3 text-sm text-blue-600 hover:underline">
                        Back to Faculty
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <form onSubmit={handleSave} className={`${cardClass} p-6 sm:p-8 lg:col-span-2`}>
                        {error && (
                            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
                        )}

                        <h3 className="text-base font-bold text-slate-900">Identity (cannot be changed)</h3>
                        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <FormField label="Employee ID" icon={IdCardIcon}>
                                <input value={person.employee_id || '-'} readOnly className={`${readOnlyClass} font-mono`} />
                            </FormField>
                            <FormField label="Email" icon={MailIcon} hint="The faculty logs in with this email">
                                <input value={person.email} readOnly className={readOnlyClass} />
                            </FormField>
                        </div>

                        <h3 className="mt-8 text-base font-bold text-slate-900">Details</h3>
                        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <FormField label="Full name" required icon={UserIcon}>
                                <input name="name" value={form.name} onChange={handleChange} className={`${inputClass} pl-11`} />
                            </FormField>
                            <FormField label="Phone" icon={PhoneIcon}>
                                <input name="phone" value={form.phone} onChange={handleChange} placeholder="Optional"
                                    className={`${inputClass} pl-11`} />
                            </FormField>
                            <FormField label="Department" icon={BuildingIcon}>
                                <input name="department" value={form.department} onChange={handleChange}
                                    placeholder="For example: Computer Science" className={`${inputClass} pl-11`} />
                            </FormField>
                            <FormField label="Designation" icon={CapIcon}>
                                <input name="designation" value={form.designation} onChange={handleChange}
                                    placeholder="For example: Assistant Professor" className={`${inputClass} pl-11`} />
                            </FormField>
                        </div>

                        <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-6">
                            <button type="submit" disabled={saving} className={`${primaryBtn} shine-hover`}>
                                {saving ? 'Saving...' : 'Update Faculty'}
                            </button>
                            <button type="button" onClick={goBack} className={ghostBtn}>
                                Cancel
                            </button>
                        </div>
                    </form>

                    {/* danger zone */}
                    <div className="h-fit rounded-2xl border border-red-100 bg-red-50/60 p-6">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-100 text-red-600">
                            <TrashIcon className="h-5 w-5" />
                        </div>
                        <h3 className="mt-4 text-base font-bold text-slate-900">Delete faculty</h3>
                        <p className="mt-1 text-sm leading-relaxed text-slate-500">
                            This removes the faculty member and their login account permanently.
                            If you only want to stop their access for now, deactivate them from the Faculty list instead.
                        </p>
                        <button
                            type="button"
                            onClick={() => setConfirmOpen(true)}
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-red-600/20 transition hover:-translate-y-0.5 hover:bg-red-700"
                        >
                            <TrashIcon className="h-4 w-4" />
                            Delete Faculty
                        </button>
                    </div>
                </div>
            )}

            <ConfirmModal
                open={confirmOpen}
                title="Delete this faculty member?"
                message={`${person?.name || 'This faculty member'} and their login account will be removed permanently. This cannot be undone.`}
                confirmLabel="Yes, delete"
                loading={deleting}
                onConfirm={handleDelete}
                onCancel={() => setConfirmOpen(false)}
            />
        </Layout>
    );
}

export default EditFaculty;