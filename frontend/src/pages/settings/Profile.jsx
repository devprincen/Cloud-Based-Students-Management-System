// pages/settings/Profile.jsx
// Shows the logged-in user's details and lets them edit name and phone.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { getErrorMessage, getProfile, updateProfile } from '../../services/authService';
import { ROLE_LABELS } from '../../utils/roles';
import { errorBoxClass, inputClass, labelClass, successBoxClass } from '../../utils/formStyles';

function Profile() {
    const { user, updateUser } = useAuth();

    const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null); // { type: 'success' | 'error', text }

    // Fetch the latest profile from the backend when the page opens
    useEffect(() => {
        let active = true;

        const loadProfile = async () => {
            try {
                const data = await getProfile();
                const fresh = data.user || data;
                if (active) {
                    updateUser(fresh);
                    setForm({ name: fresh.name || '', phone: fresh.phone || '' });
                }
            } catch (err) {
                // Keep showing the locally stored details if the request fails
            } finally {
                if (active) setLoading(false);
            }
        };

        loadProfile();
        return () => {
            active = false;
        };
    }, [updateUser]);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(null);

        if (!form.name.trim()) {
            setMessage({ type: 'error', text: 'Name cannot be empty.' });
            return;
        }

        setSaving(true);
        try {
            const payload = { name: form.name.trim(), phone: form.phone.trim() };
            const data = await updateProfile(payload);
            updateUser(data.user || { ...user, ...payload });
            setMessage({ type: 'success', text: 'Profile updated successfully.' });
        } catch (err) {
            setMessage({ type: 'error', text: getErrorMessage(err) });
        } finally {
            setSaving(false);
        }
    };

    const initial = (user?.name || 'U').trim().charAt(0).toUpperCase();

    return (
        <div className="mx-auto max-w-3xl p-6">
            <div className="mb-5 flex items-center justify-between">
                <div>
                    <h1 className="text-lg font-semibold text-slate-900">My profile</h1>
                    <p className="text-sm text-slate-500">View and update your personal details.</p>
                </div>
                <Link to="/settings" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 hover:bg-slate-50">
                    Back to settings
                </Link>
            </div>

            {/* Summary card */}
            <div className="mb-5 flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-lg font-semibold text-white">
                    {initial}
                </div>
                <div>
                    <p className="text-base font-semibold text-slate-900">{user?.name || 'User'}</p>
                    <p className="text-sm text-slate-500">{user?.email}</p>
                    <span className="mt-1 inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-700">
                        {ROLE_LABELS[user?.role] || 'User'}
                    </span>
                </div>
            </div>

            {/* Edit form */}
            <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
                {loading && <p className="text-xs text-slate-400">Loading latest details...</p>}
                {message && (
                    <div className={message.type === 'success' ? successBoxClass : errorBoxClass}>{message.text}</div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="name" className={labelClass}>Full name</label>
                        <input id="name" name="name" value={form.name} onChange={handleChange} className={inputClass} />
                    </div>
                    <div>
                        <label htmlFor="phone" className={labelClass}>Phone number</label>
                        <input id="phone" name="phone" value={form.phone} onChange={handleChange} placeholder="Enter phone number" className={inputClass} />
                    </div>
                    <div>
                        <label htmlFor="email" className={labelClass}>Email (cannot be changed)</label>
                        <input id="email" value={user?.email || ''} disabled className={inputClass} />
                    </div>
                    <div>
                        <label htmlFor="role" className={labelClass}>Role</label>
                        <input id="role" value={ROLE_LABELS[user?.role] || ''} disabled className={inputClass} />
                    </div>
                </div>

                <div className="flex justify-end">
                    <button type="submit" disabled={saving} className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60">
                        {saving ? 'Saving...' : 'Save changes'}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default Profile;