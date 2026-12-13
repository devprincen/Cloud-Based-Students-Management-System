// src/pages/admin/AdminDashboard.jsx
// REPLACES the earlier plain admin dashboard. Premium look + real numbers:
// student count, course count, faculty count and how many faculty still have to register.
// (The detailed analytics / reports will come from the Dashboard module later.)
//
// NOTE: faculty data comes from the axios file at '../../services/api'. If your file has another
// name or folder, change that one import line.

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import HeroBanner from '../../components/common/HeroBanner';
import StatCard from '../../components/common/StatCard';
import {
    ArrowRightIcon,
    BookIcon,
    CapIcon,
    ClockIcon,
    PlusIcon,
    UserPlusIcon,
    UsersIcon,
} from '../../components/common/Icons';
import { avatarTone, cardClass, heroBtn, heroBtnGhost, initialsOf } from '../../components/common/ui';
import useAuth from '../../hooks/useAuth';
import api from '../../services/api';
import { getAllStudents } from '../../services/studentService';

// CHANGED: only the student and faculty management actions are here. Attendance, marks and courses
// belong to the faculty, so they were removed from the admin dashboard.
const QUICK_ACTIONS = [
    { to: '/students', title: 'Manage Students', text: 'Search, edit or deactivate student records.', icon: UsersIcon, tone: 'bg-blue-50 text-blue-600' },
    { to: '/students/add', title: 'Add Student', text: 'Register a new student in the system.', icon: UserPlusIcon, tone: 'bg-emerald-50 text-emerald-600' },
    { to: '/admin/faculty', title: 'Manage Faculty', text: 'See every teacher and their account status.', icon: CapIcon, tone: 'bg-violet-50 text-violet-600' },
    { to: '/admin/faculty/add', title: 'Add Faculty', text: 'Invite a teacher to join the portal.', icon: PlusIcon, tone: 'bg-amber-50 text-amber-600' },
];

function AdminDashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const [students, setStudents] = useState([]);
    const [faculty, setFaculty] = useState([]);
    const [loading, setLoading] = useState(true);

    // Load both lists once. If one of them fails the other one still shows.
    useEffect(() => {
        let alive = true;
        const load = async () => {
            const [studentsResult, facultyResult] = await Promise.allSettled([getAllStudents({}), api.get('/faculty')]);
            if (!alive) return;
            if (studentsResult.status === 'fulfilled' && Array.isArray(studentsResult.value)) {
                setStudents(studentsResult.value);
            }
            if (facultyResult.status === 'fulfilled' && Array.isArray(facultyResult.value.data)) {
                setFaculty(facultyResult.value.data);
            }
            setLoading(false);
        };
        load();
        return () => {
            alive = false;
        };
    }, []);

    const courseCount = new Set(students.map((s) => s.course).filter(Boolean)).size;
    const pendingFaculty = faculty.filter((f) => f.status === 'active' && !f.has_account).length;
    const recentStudents = [...students].sort((a, b) => b.id - a.id).slice(0, 5);
    const recentFaculty = faculty.slice(0, 5);
    const firstName = String(user?.name || 'Admin').split(' ')[0];

    return (
        <Layout>
            <HeroBanner
                eyebrow="Admin Panel"
                title={`Welcome back, ${firstName}`}
                subtitle="Here is what is happening at your institute today. Add students and faculty, and keep every record in one place."
            >
                <button type="button" onClick={() => navigate('/students/add')} className={`${heroBtn} shine-hover`}>
                    <UserPlusIcon className="h-4 w-4" />
                    Add Student
                </button>
                <button type="button" onClick={() => navigate('/admin/faculty/add')} className={heroBtnGhost}>
                    <PlusIcon className="h-4 w-4" />
                    Add Faculty
                </button>
            </HeroBanner>

            {/* numbers */}
            {/* CHANGED: "stagger" makes the cards appear one after another */}
            <div className="stagger mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Active Students" value={students.length} tone="blue" loading={loading} hint="Currently enrolled"
                    icon={<UsersIcon className="h-6 w-6" />} />
                <StatCard label="Courses" value={courseCount} tone="emerald" loading={loading} hint="Across all students"
                    icon={<BookIcon className="h-6 w-6" />} />
                <StatCard label="Faculty" value={faculty.length} tone="violet" loading={loading} hint="Added by admin"
                    icon={<CapIcon className="h-6 w-6" />} />
                <StatCard label="Pending Sign-ups" value={pendingFaculty} tone="amber" loading={loading} hint="Faculty yet to register"
                    icon={<ClockIcon className="h-6 w-6" />} />
            </div>

            {/* quick actions */}
            <h3 className="mb-4 mt-10 text-lg font-bold text-slate-900">Quick actions</h3>
            <div className="stagger grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {QUICK_ACTIONS.map((action) => {
                    const Icon = action.icon;
                    return (
                        <Link
                            key={action.to}
                            to={action.to}
                            className={`${cardClass} group p-5 transition duration-200 hover:-translate-y-1 hover:shadow-lg`}
                        >
                            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${action.tone}`}>
                                <Icon className="h-6 w-6" />
                            </div>
                            <h4 className="mt-4 font-semibold text-slate-900">{action.title}</h4>
                            <p className="mt-1 text-sm leading-relaxed text-slate-500">{action.text}</p>
                            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-blue-600">
                                Open
                                <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </span>
                        </Link>
                    );
                })}
            </div>

            {/* recent lists */}
            <div className="stagger mt-10 grid grid-cols-1 gap-5 lg:grid-cols-5">
                <div className={`${cardClass} lg:col-span-3`}>
                    <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                        <h3 className="font-bold text-slate-900">Recently added students</h3>
                        <Link to="/students" className="text-sm font-medium text-blue-600 hover:underline">View all</Link>
                    </div>
                    {loading ? (
                        <p className="px-6 py-10 text-center text-sm text-slate-400">Loading...</p>
                    ) : recentStudents.length === 0 ? (
                        <p className="px-6 py-10 text-center text-sm text-slate-400">No students yet. Add your first student.</p>
                    ) : (
                        <ul className="divide-y divide-slate-100">
                            {recentStudents.map((s) => (
                                <li key={s.id} className="flex items-center gap-4 px-6 py-3.5">
                                    <div className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold ${avatarTone(s.id)}`}>
                                        {initialsOf(s.first_name, s.last_name)}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-slate-900">{s.first_name} {s.last_name}</p>
                                        <p className="truncate font-mono text-xs text-slate-400">{s.enrollment_no}</p>
                                    </div>
                                    {s.course && (
                                        <span className="hidden rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 sm:inline-block">
                                            {s.course}
                                        </span>
                                    )}
                                    <Link to={`/students/${s.id}`} className="text-sm font-medium text-blue-600 hover:underline">View</Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className={`${cardClass} lg:col-span-2`}>
                    <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                        <h3 className="font-bold text-slate-900">Faculty</h3>
                        <Link to="/admin/faculty" className="text-sm font-medium text-blue-600 hover:underline">View all</Link>
                    </div>
                    {loading ? (
                        <p className="px-6 py-10 text-center text-sm text-slate-400">Loading...</p>
                    ) : recentFaculty.length === 0 ? (
                        <p className="px-6 py-10 text-center text-sm text-slate-400">No faculty yet. Add your first teacher.</p>
                    ) : (
                        <ul className="divide-y divide-slate-100">
                            {recentFaculty.map((f) => (
                                <li key={f.id} className="flex items-center gap-3 px-6 py-3.5">
                                    <div className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold ${avatarTone(f.id)}`}>
                                        {initialsOf(String(f.name).split(' ')[0], String(f.name).split(' ')[1])}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-slate-900">{f.name}</p>
                                        <p className="truncate text-xs text-slate-400">{f.department || f.email}</p>
                                    </div>
                                    {f.has_account ? (
                                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">Registered</span>
                                    ) : (
                                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">Pending</span>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </Layout>
    );
}

export default AdminDashboard;