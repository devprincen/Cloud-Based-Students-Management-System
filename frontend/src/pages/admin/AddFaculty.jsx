// src/pages/admin/AddFaculty.jsx
// REPLACES the earlier plain Add Faculty form. The admin adds a teacher here. After this the teacher
// can register ONCE using exactly the same email they were added with.
//
// NOTE: this imports the axios instance from '../../services/api'.
// If your axios file has a different name or folder, change that one import line.

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Breadcrumb from '../../components/common/Breadcrumb';
import PageHeader from '../../components/common/PageHeader';
import {
    ArrowLeftIcon,
    BuildingIcon,
    CapIcon,
    CheckIcon,
    MailIcon,
    PhoneIcon,
    UserIcon,
} from '../../components/common/Icons';
import { cardClass, errorText, ghostBtn, inputClass, primaryBtn } from '../../components/common/ui';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

const EMPTY_FORM = { name: '', email: '', phone: '', department: '', designation: '' };

const STEPS = [
    { title: 'Admin adds the faculty', text: 'Fill this form with the name and the email of the teacher.' },
    { title: 'Faculty registers once', text: 'On the Register page they choose Faculty, use the same email and set a password.' },
    { title: 'Faculty logs in', text: 'From then on they log in and land on their own faculty dashboard.' },
];

// A labelled input with an icon on the left
function Field({ label, required, icon, children }) {
    const Icon = icon;
    return (
        <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">
                {label} {required && <span className="text-red-500">*</span>}
            </span>
            <div className="relative">
                {Icon && <Icon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />}
                {children}
            </div>
        </label>
    );
}

function AddFaculty() {
    const navigate = useNavigate();
    const showToast = useToast();

    const [form, setForm] = useState(EMPTY_FORM);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (form.name.trim().length < 2) {
            setError('Please enter the full name of the faculty member.');
            return;
        }
        if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
            setError('Please enter a valid email address.');
            return;
        }

        setSubmitting(true);
        try {
            await api.post('/faculty', {
                name: form.name.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                department: form.department.trim(),
                designation: form.designation.trim(),
            });
            showToast('success', 'Faculty added. They can now register with this email.');
            navigate('/admin/faculty');
        } catch (err) {
            setError(errorText(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Layout>
            <Breadcrumb
                trail={[
                    { label: 'Dashboard', onClick: () => navigate('/admin') },
                    { label: 'Faculty', onClick: () => navigate('/admin/faculty') },
                ]}
                current="Add Faculty"
                onHome={() => navigate('/admin')}
                action={
                    <button type="button" onClick={() => navigate('/admin/faculty')} className={ghostBtn}>
                        <ArrowLeftIcon className="h-4 w-4" />
                        Back to Faculty
                    </button>
                }
            />

            <PageHeader
                icon={<CapIcon className="h-8 w-8" />}
                title="Add Faculty"
                subtitle="Add a teacher so they can register and log in to the portal."
            />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* form */}
                <form onSubmit={handleSubmit} className={`${cardClass} p-6 sm:p-8 lg:col-span-2`}>
                    {error && (
                        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
                    )}

                    <h3 className="text-base font-bold text-slate-900">Personal details</h3>
                    <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <Field label="Full name" required icon={UserIcon}>
                            <input name="name" value={form.name} onChange={handleChange} placeholder="Enter full name"
                                className={`${inputClass} pl-11`} />
                        </Field>
                        <Field label="Email" required icon={MailIcon}>
                            <input name="email" type="email" value={form.email} onChange={handleChange}
                                placeholder="Enter email address" className={`${inputClass} pl-11`} />
                        </Field>
                        <Field label="Phone" icon={PhoneIcon}>
                            <input name="phone" value={form.phone} onChange={handleChange} placeholder="Optional"
                                className={`${inputClass} pl-11`} />
                        </Field>
                    </div>

                    <h3 className="mt-8 text-base font-bold text-slate-900">Work details</h3>
                    <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <Field label="Department" icon={BuildingIcon}>
                            <input name="department" value={form.department} onChange={handleChange}
                                placeholder="For example: Computer Science" className={`${inputClass} pl-11`} />
                        </Field>
                        <Field label="Designation" icon={CapIcon}>
                            <input name="designation" value={form.designation} onChange={handleChange}
                                placeholder="For example: Assistant Professor" className={`${inputClass} pl-11`} />
                        </Field>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-6">
                        <button type="submit" disabled={submitting} className={primaryBtn}>
                            {submitting ? 'Adding...' : 'Add Faculty'}
                        </button>
                        <button type="button" onClick={() => navigate('/admin/faculty')} className={ghostBtn}>
                            Cancel
                        </button>
                    </div>
                </form>

                {/* how it works */}
                <div className={`${cardClass} h-fit p-6`}>
                    <h3 className="text-base font-bold text-slate-900">How it works</h3>
                    <ol className="mt-5 space-y-5">
                        {STEPS.map((step, index) => (
                            <li key={step.title} className="flex gap-4">
                                <span
                                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                                    style={{ background: 'linear-gradient(135deg, #3b82f6, #4f46e5)' }}
                                >
                                    {index + 1}
                                </span>
                                <div>
                                    <p className="text-sm font-semibold text-slate-900">{step.title}</p>
                                    <p className="mt-0.5 text-sm leading-relaxed text-slate-500">{step.text}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                    <div className="mt-6 flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
                        <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
                        The email must be exactly the same when the faculty registers.
                    </div>
                </div>
            </div>
        </Layout>
    );
}

export default AddFaculty;