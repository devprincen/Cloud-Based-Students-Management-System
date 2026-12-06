// pages/auth/Login.jsx
// One login screen for all three roles. The tab decides which role the account must have.

import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import { AuthButton, AuthField, LockIcon, LoginIcon, MailIcon } from '../../components/auth/AuthControls';
import useAuth from '../../hooks/useAuth';
import { getErrorMessage } from '../../services/authService';
import { ROLES } from '../../utils/roles';
import { homeForRole } from '../../utils/roleRoutes';
import { errorBoxClass, successBoxClass } from '../../utils/formStyles';

const TABS = [
    { role: ROLES.STUDENT, label: 'Student' },
    { role: ROLES.FACULTY, label: 'Faculty' },
    { role: ROLES.ADMIN, label: 'Admin' },
];

const REMEMBER_KEY = 'rememberedEmail';

// "Remember my email" only stores the email (never the password) so it can be pre-filled next time
const readRememberedEmail = () => {
    try {
        return localStorage.getItem(REMEMBER_KEY) || '';
    } catch (err) {
        return '';
    }
};

const saveRememberedEmail = (email, remember) => {
    try {
        if (remember) localStorage.setItem(REMEMBER_KEY, email);
        else localStorage.removeItem(REMEMBER_KEY);
    } catch (err) {
        // storage not available, nothing to do
    }
};

function Login() {
    const { login, isAuthenticated, user } = useAuth();
    const location = useLocation();

    const savedEmail = readRememberedEmail();
    const [role, setRole] = useState(ROLES.STUDENT);
    const [form, setForm] = useState({ email: savedEmail, password: '' });
    const [remember, setRemember] = useState(Boolean(savedEmail));
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const notice = location.state?.message; // e.g. "Account created. Please log in."
    const from = location.state?.from?.pathname; // page the user tried to open before login

    // CHANGED: the dashboard now depends on the role (admin / faculty / student).
    // If the role is unknown, target is null and the login form is simply shown (no redirect loop).
    const target = from || homeForRole(user?.role);

    // Already logged in: skip the login screen
    if (isAuthenticated && target) {
        return <Navigate to={target} replace />;
    }

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!form.email.trim() || !form.password) {
            setError('Please enter your email and password.');
            return;
        }

        setSubmitting(true);
        try {
            // On success the context updates and the redirect above takes over
            await login({ email: form.email.trim(), password: form.password, role }, role);
            saveRememberedEmail(form.email.trim(), remember);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout
            title={<>Welcome <span className="text-blue-600">Back</span></>}
            subtitle="Log in to continue to Campus SMS."
            // CHANGED: the footer used to hide "Create an account" on the Admin tab.
            // Admins can now register too (their email must already be in the admins table), so it always shows.
            footer={
                <>
                    New here?{' '}
                    <Link to="/register" className="font-semibold text-blue-600 hover:underline">
                        Create an account
                    </Link>
                </>
            }
        >
            {/* Role tabs */}
            <div className="mb-5 grid grid-cols-3 gap-1 rounded-full bg-slate-100/80 p-1">
                {TABS.map((tab) => (
                    <button
                        key={tab.role}
                        type="button"
                        onClick={() => {
                            setRole(tab.role);
                            setError('');
                        }}
                        className={`rounded-full px-2 py-2 text-xs font-medium transition ${role === tab.role ? 'bg-white text-blue-600 shadow' : 'text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {notice && <div className={successBoxClass}>{notice}</div>}
                {error && <div className={errorBoxClass}>{error}</div>}

                <AuthField
                    id="email"
                    name="email"
                    type="email"
                    label="Email"
                    icon={<MailIcon />}
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                />

                <AuthField
                    id="password"
                    name="password"
                    type="password"
                    label="Password"
                    icon={<LockIcon />}
                    autoComplete="current-password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                />

                <div className="flex items-center justify-between px-1 text-xs">
                    <label className="flex cursor-pointer items-center gap-2 text-slate-600">
                        <input
                            type="checkbox"
                            checked={remember}
                            onChange={(e) => setRemember(e.target.checked)}
                            className="h-4 w-4 rounded border-slate-300 accent-blue-600"
                        />
                        Remember my email
                    </label>
                    <Link to="/forgot-password" className="font-medium text-blue-600 hover:underline">
                        Forgot password?
                    </Link>
                </div>

                <AuthButton icon={<LoginIcon />} loading={submitting}>
                    {submitting ? 'Signing in...' : 'Sign In'}
                </AuthButton>
            </form>
        </AuthLayout>
    );
}

export default Login;