// src/components/layout/DashboardShell.jsx
// NEW FILE: the frame (sidebar + header + page area) used by the Admin, Faculty and Student layouts.
// Each layout passes its own menu, name and colours, so the three dashboards look and behave differently.

import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

function DashboardShell({ brand, panelName, menu, theme }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false); // sidebar open/close on mobile

    const handleLogout = async () => {
        try {
            // Uses the logout from your AuthContext when it exists
            if (typeof logout === 'function') {
                await logout();
                navigate('/login', { replace: true });
                return;
            }
        } catch (err) {
            // fall through to the manual logout below
        }
        // Fallback: clear the saved login and reload the login page
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.assign('/login');
    };

    return (
        <div className="flex min-h-screen bg-slate-50">
            {/* Dark overlay behind the sidebar on mobile */}
            {menuOpen && (
                <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setMenuOpen(false)} />
            )}

            {/* SIDEBAR */}
            <aside
                className={`fixed inset-y-0 left-0 z-40 w-64 transform text-white transition-transform md:static md:translate-x-0 ${theme.sidebar} ${menuOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <div className="px-6 py-5">
                    <p className="text-lg font-bold">{brand}</p>
                    <p className="text-xs opacity-70">{panelName}</p>
                </div>

                <nav className="space-y-1 px-3">
                    {menu.map((item) =>
                        item.soon ? (
                            // Pages that are not built yet are shown greyed out
                            <span
                                key={item.label}
                                className="flex cursor-not-allowed items-center justify-between rounded-lg px-3 py-2 text-sm opacity-50"
                            >
                                {item.label}
                                <small className="rounded bg-white/20 px-1.5 py-0.5 text-[10px]">Soon</small>
                            </span>
                        ) : (
                            <NavLink
                                key={item.label}
                                to={item.to}
                                end={item.end}
                                onClick={() => setMenuOpen(false)}
                                className={({ isActive }) =>
                                    `block rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? theme.active : theme.hover
                                    }`
                                }
                            >
                                {item.label}
                            </NavLink>
                        )
                    )}
                </nav>
            </aside>

            {/* RIGHT SIDE: header + page */}
            <div className="flex min-w-0 flex-1 flex-col">
                {/* HEADER */}
                <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMenuOpen(true)}
                            className="rounded-md border border-slate-200 px-2 py-1 text-slate-600 md:hidden"
                            aria-label="Open menu"
                        >
                            ☰
                        </button>
                        <h1 className="text-base font-semibold text-slate-800">{panelName}</h1>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="text-right">
                            <p className="text-sm font-medium text-slate-800">{user?.name || 'User'}</p>
                            <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${theme.badge}`}>
                                {panelName}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100"
                        >
                            Logout
                        </button>
                    </div>
                </header>

                {/* The current page (dashboard, students list, etc.) is drawn here */}
                <main className="flex-1 p-4 md:p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default DashboardShell;