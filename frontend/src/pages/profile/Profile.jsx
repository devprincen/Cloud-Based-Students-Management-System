// src/pages/profile/Profile.jsx
// NEW FILE: "My Profile" for the ADMIN and the FACULTY (students have their own StudentProfile page).
// It reads GET /api/auth/profile, which returns the login account (user) and the matching admins / faculty row (profile).
//
// NOTE: this imports the axios instance from '../../services/api'.
// If your axios file has a different name or folder, change that one import line.

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Breadcrumb from '../../components/common/Breadcrumb';
import PageHeader from '../../components/common/PageHeader';
import {
    BuildingIcon,
    CalendarIcon,
    CapIcon,
    ClockIcon,
    IdCardIcon,
    KeyIcon,
    MailIcon,
    PhoneIcon,
    ShieldIcon,
    UserIcon,
} from '../../components/common/Icons';
import { cardClass, errorText, heroBtn, heroStyle } from '../../components/common/ui';
import useAuth from '../../hooks/useAuth';
import api from '../../services/api';
import { homeForRole, normalizeRoleName } from '../../utils/roleRoutes';

const formatDateTime = (value) => {
    if (!value) return '-';
    const d = new Date(value);
    if (isNaN(d.getTime())) return '-';
    return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

const formatDate = (value) => {
    if (!value) return '-';
    const d = new Date(value);
    if (isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
};

function InfoRow({ icon, label, value, mono = false }) {
    const Icon = icon;
    return (
        <div className="flex items-center gap-4 py-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
                <p className="text-xs text-slate-400">{label}</p>
                <p className={`truncate text-sm font-medium text-slate-800 ${mono ? 'font-mono' : ''}`}>{value || '-'}</p>
            </div>
        </div>
    );
}

function Profile() {
    const navigate = useNavigate();
    const { user: loggedIn } = useAuth();
    const role = normalizeRoleName(loggedIn?.role);
    const home = homeForRole(role) || '/';
    const isAdmin = role === 'admin';

    const [data, setData] = useState(null); // { user, profile }
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const load = async () => {
            try {
                const res = await api.get('/auth/profile');
                setData(res.data);
            } catch (err) {
                setError(errorText(err, 'Your profile could not be loaded.'));
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const account = data?.user;
    const profile = data?.profile;
    const name = account?.name || loggedIn?.name || '';
    const initials = name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();

    // Admin has no number in the database, so a tidy code is built from the admin id (ADM-0001)
    const idLabel = isAdmin ? 'Admin ID' : 'Employee ID';
    const idValue = isAdmin
        ? account?.admin_id
            ? `ADM-${String(account.admin_id).padStart(4, '0')}`
            : '-'
        : profile?.employee_id;

    return (
        <Layout>
            <Breadcrumb
                trail={[{ label: 'Dashboard', onClick: () => navigate(home) }]}
                current="My Profile"
                onHome={() => navigate(home)}
            />

            <PageHeader
                icon={<ShieldIcon className="h-8 w-8" />}
                title="My Profile"
                subtitle="Your account and role details."
            />

            {loading ? (
                <div className={`${cardClass} py-16 text-center text-sm text-slate-400`}>Loading profile...</div>
            ) : error ? (
                <div className={`${cardClass} py-16 text-center text-sm text-red-600`}>{error}</div>
            ) : (
                <>
                    {/* hero */}
                    <div className="relative overflow-hidden rounded-3xl p-7 text-white shadow-xl shadow-blue-900/10 sm:p-9" style={heroStyle}>
                        <div className="anim-float pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
                        <div className="pointer-events-none absolute -bottom-24 right-28 h-56 w-56 rounded-full bg-white/5" />

                        <div className="relative flex flex-wrap items-center justify-between gap-6">
                            <div className="flex items-center gap-5">
                                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-2xl font-bold ring-1 ring-white/30 backdrop-blur">
                                    {initials || '?'}
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{name}</h2>
                                    <p className="mt-0.5 text-sm text-blue-100">{account?.email}</p>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                                            {isAdmin ? 'Administrator' : 'Faculty'}
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-medium text-emerald-50 ring-1 ring-emerald-300/30">
                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                                            {account?.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <Link to="/changePassword" className={heroBtn}>
                                <KeyIcon className="h-4 w-4" />
                                Change Password
                            </Link>
                        </div>
                    </div>

                    <div className="stagger mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
                        <div className={`${cardClass} p-6`}>
                            <h3 className="font-bold text-slate-900">Account</h3>
                            <div className="mt-2 divide-y divide-slate-100">
                                <InfoRow icon={UserIcon} label="Full name" value={name} />
                                <InfoRow icon={MailIcon} label="Email" value={account?.email} />
                                <InfoRow icon={IdCardIcon} label={idLabel} value={idValue} mono />
                                <InfoRow icon={ShieldIcon} label="Role" value={isAdmin ? 'Administrator' : 'Faculty / Teacher'} />
                            </div>
                        </div>

                        <div className={`${cardClass} p-6`}>
                            <h3 className="font-bold text-slate-900">{isAdmin ? 'Activity' : 'Work details'}</h3>
                            <div className="mt-2 divide-y divide-slate-100">
                                {!isAdmin && (
                                    <>
                                        <InfoRow icon={BuildingIcon} label="Department" value={profile?.department} />
                                        <InfoRow icon={CapIcon} label="Designation" value={profile?.designation} />
                                        <InfoRow icon={PhoneIcon} label="Phone" value={profile?.phone} />
                                    </>
                                )}
                                <InfoRow icon={CalendarIcon} label="Member since" value={formatDate(account?.created_at)} />
                                <InfoRow icon={ClockIcon} label="Last login" value={formatDateTime(account?.last_login_at)} />
                            </div>
                        </div>
                    </div>
                </>
            )}
        </Layout>
    );
}

export default Profile;