// pages/settings/Settings.jsx
// Account hub: shortcuts to profile and password pages, plus logout.

import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { ROLE_LABELS } from '../../utils/roles';

const CARDS = [
    { title: 'My profile', text: 'View and edit your personal details.', to: '/settings/profile' },
    { title: 'Change password', text: 'Update the password you use to log in.', to: '/settings/change-password' },
];

function Settings() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        navigate('/login', { replace: true }); // go to login first so no "redirect back" page is remembered
        logout();
    };

    return (
        <div className="mx-auto max-w-3xl p-6">
            <div className="mb-5">
                <h1 className="text-lg font-semibold text-slate-900">Settings</h1>
                <p className="text-sm text-slate-500">
                    Signed in as {user?.name || user?.email} ({ROLE_LABELS[user?.role] || 'User'}).
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {CARDS.map((card) => (
                    <Link
                        key={card.to}
                        to={card.to}
                        className="rounded-xl border border-slate-200 bg-white p-5 hover:border-blue-300 hover:shadow-sm"
                    >
                        <p className="text-sm font-semibold text-slate-900">{card.title}</p>
                        <p className="mt-1 text-xs text-slate-500">{card.text}</p>
                    </Link>
                ))}
            </div>

            <button
                onClick={handleLogout}
                className="mt-6 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50"
            >
                Log out
            </button>
        </div>
    );
}

export default Settings;