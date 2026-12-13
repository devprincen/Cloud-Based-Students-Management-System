// src/components/layout/Layout.jsx
// ONE layout for all three roles (admin, faculty, student). Every page wraps itself like before:
//   <Layout> ...page... </Layout>
//
// CHANGED in this version:
//   1) The sidebar is no longer dark navy. It is a bright blue-to-indigo gradient (project colours).
//   2) The sidebar can be collapsed to an icon-only bar and opened again (desktop button in the header and on the
//      sidebar edge). The choice is remembered. On phones it is a slide-in drawer.
//   3) Smooth animations: page fade-in, hover movement on menu items, floating circles in the sidebar.
//   4) "My Profile" added to the admin and faculty menus.

import { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import '../../styles/animations.css';
import useAuth from '../../hooks/useAuth';
import { normalizeRoleName } from '../../utils/roleRoutes';
import {
    BookIcon,
    CalendarIcon,
    CapIcon,
    ChartIcon,
    ChevronDownIcon,
    ChevronLeftIcon,
    DashboardIcon,
    FolderIcon,
    KeyIcon,
    LogoutIcon,
    MenuIcon,
    PlusIcon,
    ShieldIcon,
    SidebarIcon,
    UserIcon,
    UserPlusIcon,
    UsersIcon,
    XIcon,
} from '../common/Icons';

const COLLAPSE_KEY = 'sidebarCollapsed';

const ROLE_META = {
    admin: { label: 'Administrator', panel: 'Admin Panel' },
    teacher: { label: 'Faculty', panel: 'Faculty Panel' },
    student: { label: 'Student', panel: 'Student Panel' },
};

// The sidebar menu for each role. Items with soon: true are shown greyed out until that page exists.
// CHANGED: Attendance, Marks and Courses (Youvan's modules) are now real links instead of "Soon".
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
            // CHANGED: the Academics section (attendance, marks, courses) was removed from the admin menu.
            // Those modules are handled by the faculty only.
            {
                section: 'Account',
                items: [
                    { to: '/profile', label: 'My Profile', icon: ShieldIcon },
                    { to: '/changePassword', label: 'Change Password', icon: KeyIcon },
                ],
            },
        ];
    }

    if (role === 'teacher') {
        return [
            { section: 'Overview', items: [{ to: '/faculty', label: 'Dashboard', icon: DashboardIcon, end: true }] },
            {
                section: 'Academics',
                items: [
                    { to: '/attendance', label: 'Attendance', icon: CalendarIcon, end: true },
                    { to: '/attendance/report', label: 'Attendance Report', icon: ChartIcon },
                    { to: '/marks', label: 'Results', icon: ChartIcon, end: true },
                    { to: '/marks/add', label: 'Enter Marks', icon: PlusIcon },
                    { to: '/classes', label: 'Courses', icon: BookIcon, end: true },
                    // CHANGED: faculty manage the courses, so they also get Add Course
                    { to: '/classes/add', label: 'Add Course', icon: PlusIcon },
                ],
            },
            {
                section: 'Account',
                items: [
                    { to: '/profile', label: 'My Profile', icon: ShieldIcon },
                    { to: '/changePassword', label: 'Change Password', icon: KeyIcon },
                ],
            },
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
                { to: '/attendance/report', label: 'My Attendance', icon: CalendarIcon },
                { to: '/marks', label: 'My Results', icon: ChartIcon },
                { to: '/classes', label: 'Courses', icon: BookIcon },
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

// CHANGED: reads the saved sidebar choice (open or collapsed)
const readCollapsed = () => {
    try {
        return localStorage.getItem(COLLAPSE_KEY) === '1';
    } catch (err) {
        return false;
    }
};

function Layout({ children }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const role = normalizeRoleName(user?.role);
    const meta = ROLE_META[role] || { label: 'User', panel: 'Campus SMS' };
    const menu = buildMenu(role, user);
    const firstName = String(user?.name || '').trim().split(/\s+/)[0] || 'there';

    const [drawerOpen, setDrawerOpen] = useState(false); // sidebar on phones
    const [collapsed, setCollapsed] = useState(readCollapsed); // CHANGED: sidebar collapsed on desktop
    const [profileOpen, setProfileOpen] = useState(false); // little menu under the avatar
    const profileRef = useRef(null);

    // CHANGED: collapse / open the sidebar and remember the choice
    const toggleCollapsed = () => {
        const next = !collapsed;
        setCollapsed(next);
        try {
            localStorage.setItem(COLLAPSE_KEY, next ? '1' : '0');
        } catch (err) {
            // storage not available, the choice just will not be remembered
        }
    };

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

    // The "lg:" classes below apply only on desktop. On phones the drawer is always full width.
    const hideWhenCollapsed = collapsed ? 'lg:hidden' : '';

    return (
        <div
            className="min-h-screen"
            // CHANGED: a very light blue page background with a soft glow at the top
            style={{
                background:
                    'radial-gradient(900px 380px at 85% -8%, #dbe7ff 0%, rgba(219,231,255,0) 70%), #f5f8ff',
            }}
        >
            {/* dark overlay behind the sidebar on phones */}
            {drawerOpen && (
                <div className="anim-fade-in fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden" onClick={() => setDrawerOpen(false)} />
            )}

            {/* ============ SIDEBAR ============ */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col text-white shadow-2xl shadow-blue-900/20 transition-all duration-300 ease-out lg:translate-x-0 ${collapsed ? 'lg:w-20' : 'lg:w-72'
                    } ${drawerOpen ? 'translate-x-0' : '-translate-x-full'}`}
                // CHANGED: bright blue to indigo gradient instead of dark navy
                style={{ background: 'linear-gradient(175deg, #2f6df6 0%, #3d5af1 50%, #5b4de8 100%)' }}
            >
                {/* decorative floating circles (CHANGED: clipped inside the sidebar by this wrapper) */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="anim-float absolute -right-10 top-20 h-40 w-40 rounded-full bg-white/10" />
                    <div className="anim-float absolute -left-12 bottom-32 h-36 w-36 rounded-full bg-white/10" style={{ animationDelay: '2s' }} />
                </div>

                {/* edge button: collapse / open (desktop only) */}
                <button
                    type="button"
                    onClick={toggleCollapsed}
                    title={collapsed ? 'Open sidebar' : 'Collapse sidebar'}
                    className="absolute -right-3.5 top-9 z-10 hidden h-7 w-7 items-center justify-center rounded-full bg-white text-blue-600 shadow-lg ring-1 ring-blue-100 transition hover:scale-110 lg:flex"
                >
                    <ChevronLeftIcon className={`h-4 w-4 transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} />
                </button>

                {/* brand */}
                <div className={`relative flex items-center justify-between px-6 py-6 ${collapsed ? 'lg:justify-center lg:px-0' : ''}`}>
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white shadow-lg shadow-blue-900/20">
                            <CapIcon className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className={hideWhenCollapsed}>
                            <p className="text-lg font-bold leading-tight tracking-tight">Campus SMS</p>
                            <p className="text-xs text-blue-100/80">{meta.panel}</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setDrawerOpen(false)}
                        className="rounded-lg p-1.5 text-blue-100 hover:bg-white/15 lg:hidden"
                        aria-label="Close menu"
                    >
                        <XIcon className="h-5 w-5" />
                    </button>
                </div>

                {/* menu */}
                <nav className="relative flex-1 space-y-5 overflow-y-auto overflow-x-hidden px-4 pb-4">
                    {menu.map((group) => (
                        <div key={group.section}>
                            <p className={`mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-100/70 ${hideWhenCollapsed}`}>
                                {group.section}
                            </p>
                            {/* a thin line replaces the section title when the sidebar is collapsed */}
                            {collapsed && <div className="mx-3 mb-2 hidden h-px bg-white/25 lg:block" />}

                            <div className="space-y-1">
                                {group.items.map((item) => {
                                    const Icon = item.icon;

                                    // Pages that are not built yet
                                    if (item.soon) {
                                        return (
                                            <span
                                                key={item.label}
                                                title={`${item.label} (coming soon)`}
                                                className={`flex cursor-not-allowed items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-blue-100/55 ${collapsed ? 'lg:justify-center lg:px-0' : ''
                                                    }`}
                                            >
                                                <Icon className="h-5 w-5 shrink-0" />
                                                <span className={`flex-1 ${hideWhenCollapsed}`}>{item.label}</span>
                                                <span className={`rounded-md bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-blue-50 ${hideWhenCollapsed}`}>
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
                                            title={item.label}
                                            onClick={() => setDrawerOpen(false)}
                                            className={({ isActive }) =>
                                                `group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${collapsed ? 'lg:justify-center lg:px-0' : ''
                                                } ${isActive
                                                    ? 'bg-white text-blue-700 shadow-lg shadow-blue-900/20'
                                                    : 'text-blue-50/90 hover:translate-x-1 hover:bg-white/15 hover:text-white'
                                                }`
                                            }
                                        >
                                            {({ isActive }) => (
                                                <>
                                                    <Icon
                                                        className={`h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110 ${isActive ? 'text-blue-600' : ''
                                                            }`}
                                                    />
                                                    <span className={hideWhenCollapsed}>{item.label}</span>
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
                <div className="relative border-t border-white/20 p-4">
                    <div className={`flex items-center gap-3 rounded-2xl bg-white/15 p-3 backdrop-blur ${collapsed ? 'lg:justify-center lg:bg-transparent lg:p-0' : ''}`}>
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-blue-700">
                            {initialsFromName(user?.name)}
                        </div>
                        <div className={`min-w-0 flex-1 ${hideWhenCollapsed}`}>
                            <p className="truncate text-sm font-semibold">{user?.name || 'User'}</p>
                            <p className="truncate text-xs text-blue-100/80">{user?.email}</p>
                        </div>
                        <button
                            type="button"
                            onClick={handleLogout}
                            title="Logout"
                            className={`rounded-lg p-2 text-blue-100 transition hover:bg-white/20 hover:text-white ${hideWhenCollapsed}`}
                        >
                            <LogoutIcon className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </aside>

            {/* ============ RIGHT SIDE ============ */}
            {/* CHANGED: the left space follows the sidebar width (72 when open, 20 when collapsed) */}
            <div className={`transition-all duration-300 ease-out ${collapsed ? 'lg:pl-20' : 'lg:pl-72'}`}>
                {/* header */}
                <header className="sticky top-0 z-30 border-b border-blue-100/60 bg-white/75 backdrop-blur-xl">
                    <div className="flex h-16 items-center justify-between px-4 sm:px-8">
                        <div className="flex items-center gap-3">
                            {/* phones: open the drawer */}
                            <button
                                type="button"
                                onClick={() => setDrawerOpen(true)}
                                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
                                aria-label="Open menu"
                            >
                                <MenuIcon className="h-5 w-5" />
                            </button>
                            {/* CHANGED: desktop: collapse / open the sidebar */}
                            <button
                                type="button"
                                onClick={toggleCollapsed}
                                title={collapsed ? 'Open sidebar' : 'Collapse sidebar'}
                                className="hidden rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 lg:inline-flex"
                                aria-label="Toggle sidebar"
                            >
                                <SidebarIcon className="h-5 w-5" />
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
                                    className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition hover:bg-blue-50"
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
                                    <div className="anim-pop absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-slate-200">
                                        <div className="border-b border-slate-100 px-4 py-3">
                                            <p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p>
                                            <p className="truncate text-xs text-slate-500">{user?.email}</p>
                                        </div>
                                        {role !== 'student' && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setProfileOpen(false);
                                                    navigate('/profile');
                                                }}
                                                className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                                            >
                                                <ShieldIcon className="h-4 w-4 text-slate-400" />
                                                My Profile
                                            </button>
                                        )}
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

                {/* the page itself (CHANGED: fades in) */}
                <main className="anim-fade-up mx-auto w-full max-w-7xl px-4 py-8 sm:px-8">{children}</main>

                <footer className="px-8 pb-8 text-center text-xs text-slate-400">
                    Campus SMS &middot; Cloud-Based Student Management System
                </footer>
            </div>
        </div>
    );
}

export default Layout;