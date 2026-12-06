// src/pages/settings/ChangePassword.jsx
// REPLACES your old ChangePassword page. Works for all three roles (admin, faculty, student):
// the sidebar and header come from <Layout>, so each person sees their own menu.
// It calls the same backend route as before: POST /api/auth/change-password.
//
// NOTE: this imports the axios instance from '../../services/api'.
// If your axios file has a different name or folder, change that one import line.

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Breadcrumb from '../../components/common/Breadcrumb';
import PageHeader from '../../components/common/PageHeader';
import { CheckIcon, EyeIcon, EyeOffIcon, KeyIcon, LockIcon } from '../../components/common/Icons';
import { cardClass, errorText, inputClass, primaryBtn } from '../../components/common/ui';
import { useToast } from '../../context/ToastContext';
import useAuth from '../../hooks/useAuth';
import api from '../../services/api';
import { homeForRole } from '../../utils/roleRoutes';

// A password field with a show / hide eye button
function PasswordField({ label, name, value, onChange, show, onToggle, autoComplete }) {
    return (
        <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
            <div className="relative">
                <LockIcon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                    name={name}
                    type={show ? 'text' : 'password'}
                    value={value}
                    onChange={onChange}
                    autoComplete={autoComplete}
                    className={`${inputClass} pl-11 pr-12`}
                    placeholder={label}
                />
                <button
                    type="button"
                    onClick={onToggle}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:text-slate-600"
                    aria-label={show ? 'Hide password' : 'Show password'}
                >
                    {show ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                </button>
            </div>
        </label>
    );
}

// One line of the live password checklist
function Rule({ ok, text }) {
    return (
        <li className={`flex items-center gap-2 text-sm ${ok ? 'text-emerald-600' : 'text-slate-400'}`}>
            <span
                className={`flex h-5 w-5 items-center justify-center rounded-full ${ok ? 'bg-emerald-100' : 'bg-slate-100'}`}
            >
                <CheckIcon className="h-3 w-3" />
            </span>
            {text}
        </li>
    );
}

function ChangePassword() {
    const navigate = useNavigate();
    const showToast = useToast();
    const { user } = useAuth();
    const home = homeForRole(user?.role) || '/';

    const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [show, setShow] = useState({ current: false, next: false, confirm: false });
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
    const toggle = (key) => setShow({ ...show, [key]: !show[key] });

    // Same rules as the backend: 8+ characters, one letter, one number, different from the old one
    const longEnough = form.newPassword.length >= 8;
    const hasLetter = /[A-Za-z]/.test(form.newPassword);
    const hasNumber = /\d/.test(form.newPassword);
    const matches = form.newPassword !== '' && form.newPassword === form.confirmPassword;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!form.currentPassword) return setError('Please enter your current password.');
        if (!longEnough || !hasLetter || !hasNumber) return setError('The new password does not meet all the rules.');
        if (!matches) return setError('The new password and the confirmation do not match.');
        if (form.currentPassword === form.newPassword) return setError('The new password must be different from the current one.');

        setSubmitting(true);
        try {
            await api.post('/auth/change-password', {
                currentPassword: form.currentPassword,
                newPassword: form.newPassword,
            });
            showToast('success', 'Password changed successfully');
            setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            setError(errorText(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Layout>
            <Breadcrumb
                trail={[{ label: 'Dashboard', onClick: () => navigate(home) }]}
                current="Change Password"
                onHome={() => navigate(home)}
            />

            <PageHeader
                icon={<KeyIcon className="h-8 w-8" />}
                title="Change Password"
                subtitle="Keep your account safe by using a strong password."
            />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <form onSubmit={handleSubmit} className={`${cardClass} space-y-5 p-6 sm:p-8 lg:col-span-2`}>
                    {error && (
                        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
                    )}

                    <PasswordField label="Current password" name="currentPassword" value={form.currentPassword}
                        onChange={handleChange} show={show.current} onToggle={() => toggle('current')} autoComplete="current-password" />
                    <PasswordField label="New password" name="newPassword" value={form.newPassword}
                        onChange={handleChange} show={show.next} onToggle={() => toggle('next')} autoComplete="new-password" />
                    <PasswordField label="Confirm new password" name="confirmPassword" value={form.confirmPassword}
                        onChange={handleChange} show={show.confirm} onToggle={() => toggle('confirm')} autoComplete="new-password" />

                    <div className="border-t border-slate-100 pt-5">
                        <button type="submit" disabled={submitting} className={primaryBtn}>
                            {submitting ? 'Saving...' : 'Update Password'}
                        </button>
                    </div>
                </form>

                <div className={`${cardClass} h-fit p-6`}>
                    <h3 className="text-base font-bold text-slate-900">Password rules</h3>
                    <ul className="mt-4 space-y-3">
                        <Rule ok={longEnough} text="At least 8 characters" />
                        <Rule ok={hasLetter} text="At least one letter" />
                        <Rule ok={hasNumber} text="At least one number" />
                        <Rule ok={matches} text="Both new passwords match" />
                    </ul>
                </div>
            </div>
        </Layout>
    );
}

export default ChangePassword;