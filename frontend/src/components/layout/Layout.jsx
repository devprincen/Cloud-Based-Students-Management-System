// src/components/layout/Layout.jsx
// REPLACES your old Layout.jsx. Every page is still wrapped like before:  <Layout> ...page... </Layout>
// but now ONE layout serves all three roles. The sidebar menu and the header change by role:
//   admin   -> students + faculty management
//   teacher -> faculty tools
//   student -> student tools
// Because every page wraps itself in <Layout>, the old "two sidebars" problem is gone.

import { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { normalizeRoleName } from '../../utils/roleRoutes';
import {
    BookIcon,
    CalendarIcon,
    CapIcon,
    ChartIcon,
    ChevronDownIcon,
    DashboardIcon,
    FolderIcon,
    KeyIcon,
    LogoutIcon,
    MenuIcon,
    PlusIcon,
    UserIcon,
    UserPlusIcon,
    UsersIcon,
    XIcon,
} from '../common/Icons';

const ROLE_META = {
    admin: { label: 'Administrator', panel: 'Admin Panel' },
    teacher: { label: 'Faculty', panel: 'Faculty Panel' },
    student: { label: 'Student', panel: 'Student Panel' },
};

// The sidebar menu for each role. Items with soon: true are shown greyed out until that page exists.
const buildMenu = (role, user) => {
    if (role === 'admin') {
        return [
            { section: 'Overview', items: [{ to: '/admin', label: 'Dashboard', icon: DashboardIcon, end: true }] },
            {
                section: 'Students',
                items: [
                    { to: '/students', label: 'All Students', icon: UsersIcon, end: true },
                    { to: '/students/add', label: 'Add Student', icon: UserPlusIcon },
                ],
            },
            {
                section: 'Faculty',
                items: [
                    { to: '/admin/faculty', label: 'All Faculty', icon: CapIcon, end: true },
                    { to: '/admin/faculty/add', label: 'Add Faculty', icon: PlusIcon },
                ],
            },
            { section: 'Account', items: [{ to: '/changePassword', label: 'Change Password', icon: KeyIcon }] },
        ];
    }

    if (role === 'teacher') {
        return [
            { section: 'Overview', items: [{ to: '/faculty', label: 'Dashboard', icon: DashboardIcon, end: true }] },
            {
                section: 'Academics',
                items: [
                    { label: 'Attendance', icon: CalendarIcon, soon: true },
                    { label: 'Marks & Results', icon: ChartIcon, soon: true },
                    { label: 'Subjects', icon: BookIcon, soon: true },
                ],
            },
            { section: 'Account', items: [{ to: '/changePassword', label: 'Change Password', icon: KeyIcon }] },
        ];
    }

    // student
    return [
        { section: 'Overview', items: [{ to: '/student', label: 'Dashboard', icon: DashboardIcon, end: true }] },
        {
            section: 'My Studies',
            items: [
                user?.student_id
                    ? { to: `/students/${user.student_id}`, label: 'My Profile', icon: UserIcon }
                    : { label: 'My Profile', icon: UserIcon, soon: true },
                { label: 'Attendance', icon: CalendarIcon, soon: true },
                { label: 'Marks & Results', icon: ChartIcon, soon: true },
                { label: 'Documents', icon: FolderIcon, soon: true },
            ],
        },
        { section: 'Account', items: [{ to: '/changePassword', label: 'Change Password', icon: KeyIcon }] },
    ];
};

const initialsFromName = (name = '') => {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    return `${parts[0][0]}${parts.length > 1 ? parts[parts.length - 1][0] : ''}`.toUpperCase();
};

const greetingNow = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
};

function Layout({ children }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const role = normalizeRoleName(user?.role);
    const meta = ROLE_META[role] || { label: 'User', panel: 'Campus SMS' };
    const menu = buildMenu(role, user);
    const firstName = String(user?.name || '').trim().split(/\s+/)[0] || 'there';

    const [drawerOpen, setDrawerOpen] = useState(false); // sidebar on phones
    const [profileOpen, setProfileOpen] = useState(false); // little menu under the avatar
    const profileRef = useRef(null);

    // Close the avatar menu when the user clicks anywhere else
    useEffect(() => {
        const onClick = (e) => {
            if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
        };
        document.addEventListener('mousedown', onClick);
        return () => document.removeEventListener('mousedown', onClick);
    }, []);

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

    const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

    return (
        <div className="min-h-screen" style={{ background: '#f4f6fb' }}>
            {/* dark overlay behind the sidebar on phones */}
            {drawerOpen && (
                <div className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden" onClick={() => setDrawerOpen(false)} />
            )}

            {/* ============ SIDEBAR ============ */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col text-white transition-transform duration-300 lg:translate-x-0 ${drawerOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
                style={{ background: 'linear-gradient(180deg, #0b1226 0%, #101a38 100%)' }}
            >
                {/* brand */}
                <div className="flex items-center justify-between px-6 py-6">
                    <div className="flex items-center gap-3">
                        <div
                            className="flex h-11 w-11 items-center justify-center rounded-2xl shadow-lg shadow-blue-500/30"
                            style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}
                        >
                            <CapIcon className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <p className="text-lg font-bold leading-tight tracking-tight">Campus SMS</p>
                            <p className="text-xs text-slate-400">{meta.panel}</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setDrawerOpen(false)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
                        aria-label="Close menu"
                    >
                        <XIcon className="h-5 w-5" />
                    </button>
                </div>

                {/* menu */}
                <nav className="flex-1 space-y-6 overflow-y-auto px-4 pb-4">
                    {menu.map((group) => (
                        <div key={group.section}>
                            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                                {group.section}
                            </p>
                            <div className="space-y-1">
                                {group.items.map((item) => {
                                    const Icon = item.icon;

                                    // Pages that are not built yet
                                    if (item.soon) {
                                        return (
                                            <span
                                                key={item.label}
                                                className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-500"
                                            >
                                                <Icon className="h-5 w-5 text-slate-600" />
                                                <span className="flex-1">{item.label}</span>
                                                <span className="rounded-md bg-white/5 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                                                    Soon
                                                </span>
                                            </span>
                                        );
                                    }

                                    return (
                                        <NavLink
                                            key={item.label}
                                            to={item.to}
                                            end={item.end}
                                            onClick={() => setDrawerOpen(false)}
                                            className={({ isActive }) =>
                                                `group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${isActive
                                                    ? 'bg-white/10 text-white'
                                                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                                                }`
                                            }
                                        >
                                            {({ isActive }) => (
                                                <>
                                                    <span
                                                        className={`absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-blue-400 transition-opacity ${isActive ? 'opacity-100' : 'opacity-0'
                                                            }`}
                                                    />
                                                    <Icon
                                                        className={`h-5 w-5 transition-colors ${isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'
                                                            }`}
                                                    />
                                                    {item.label}
                                                </>
                                            )}
                                        </NavLink>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </nav>

                {/* user card at the bottom */}
                <div className="border-t border-white/10 p-4">
                    <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3">
                        <div
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                            style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}
                        >
                            {initialsFromName(user?.name)}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">{user?.name || 'User'}</p>
                            <p className="truncate text-xs text-slate-400">{user?.email}</p>
                        </div>
                        <button
                            type="button"
                            onClick={handleLogout}
                            title="Logout"
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
                        >
                            <LogoutIcon className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </aside>

            {/* ============ RIGHT SIDE ============ */}
            <div className="lg:pl-72">
                {/* header */}
                <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
                    <div className="flex h-16 items-center justify-between px-4 sm:px-8">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setDrawerOpen(true)}
                                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
                                aria-label="Open menu"
                            >
                                <MenuIcon className="h-5 w-5" />
                            </button>
                            <div>
                                <p className="text-sm font-semibold text-slate-900 sm:text-base">
                                    {greetingNow()}, {firstName}
                                </p>
                                <p className="hidden text-xs text-slate-500 sm:block">{today}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <span className="hidden rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 ring-1 ring-blue-100 sm:inline-block">
                                {meta.label}
                            </span>

                            {/* avatar menu */}
                            <div className="relative" ref={profileRef}>
                                <button
                                    type="button"
                                    onClick={() => setProfileOpen((open) => !open)}
                                    className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition hover:bg-slate-100"
                                >
                                    <span
                                        className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white"
                                        style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}
                                    >
                                        {initialsFromName(user?.name)}
                                    </span>
                                    <ChevronDownIcon
                                        className={`h-4 w-4 text-slate-500 transition-transform ${profileOpen ? 'rotate-180' : ''}`}
                                    />
                                </button>

                                {profileOpen && (
                                    <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-slate-200">
                                        <div className="border-b border-slate-100 px-4 py-3">
                                            <p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p>
                                            <p className="truncate text-xs text-slate-500">{user?.email}</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setProfileOpen(false);
                                                navigate('/changePassword');
                                            }}
                                            className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                                        >
                                            <KeyIcon className="h-4 w-4 text-slate-400" />
                                            Change Password
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                                        >
                                            <LogoutIcon className="h-4 w-4" />
                                            Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </header>

                {/* the page itself */}
                <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8">{children}</main>

                <footer className="px-8 pb-8 text-center text-xs text-slate-400">
                    Campus SMS &middot; Cloud-Based Student Management System
                </footer>
            </div>
        </div>
    );
}

export default Layout;