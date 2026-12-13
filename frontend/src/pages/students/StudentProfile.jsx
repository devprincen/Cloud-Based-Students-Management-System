// src/pages/students/StudentProfile.jsx
// One student's full details, read-only view, split into sections.
// CHANGED: new premium look, and the page now knows WHO is looking at it:
//   admin   -> sees the "Edit Student" button and goes back to the Students list
//   faculty -> read-only, goes back to the faculty dashboard
//   student -> can only open THEIR OWN profile, read-only, goes back to the student dashboard

import { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import Layout from '../../components/layout/Layout';
import { getStudentById } from "../../services/studentService";
import api from '../../services/api'; // CHANGED: new import, used when a student opens their own profile
import Breadcrumb from "../../components/common/Breadcrumb";
// CHANGED: new imports (role helpers, icons and design tokens)
import useAuth from '../../hooks/useAuth';
import { homeForRole, normalizeRoleName } from '../../utils/roleRoutes';
import { ArrowLeftIcon, BookIcon, EditIcon, PinIcon, UserIcon } from '../../components/common/Icons';
import { cardClass, ghostBtn, heroStyle } from '../../components/common/ui';

const formatDate = (value) => {
    if (!value) return '-';
    const d = new Date(value);
    if (isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

function Row({ label, value }) {
    return (
        <div className="flex items-start justify-between gap-4 py-3">
            <dt className="shrink-0 text-sm text-slate-500">{label}</dt>
            <dd className="text-right text-sm font-medium text-slate-800">{value || '-'}</dd>
        </div>
    );
}

function Card({ title, icon, children }) {
    return (
        <div className={`${cardClass} p-6`}>
            <div className="mb-3 flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">{icon}</div>
                <h2 className="font-bold text-slate-900">{title}</h2>
            </div>
            <dl className="divide-y divide-slate-50">{children}</dl>
        </div>
    );
}

function StudentProfile() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    // CHANGED: who is looking at this page
    const role = normalizeRoleName(user?.role);
    const isAdmin = role === 'admin';
    const home = homeForRole(role) || '/';

    const [student, setStudent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const load = async () => {
            try {
                if (role === 'student') {
                    // CHANGED: a student reads their own record from /auth/profile (it never returns anybody else's)
                    const res = await api.get('/auth/profile');
                    if (!res.data?.profile) throw new Error('No student record'); // CHANGED: shows the error box instead of a blank crash
                    setStudent(res.data.profile);
                } else {
                    setStudent(await getStudentById(id));
                }
            } catch {
                setError('Student details could not be loaded...');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id, role]); // CHANGED: role added

    // CHANGED: a student can only open their own profile. Any other id sends them to their dashboard.
    if (role === 'student' && String(id) !== String(user?.student_id)) {
        return <Navigate to="/student" replace />;
    }

    // CHANGED: back goes to the Students list for admin, and to the own dashboard for everyone else
    const goBack = () => navigate(isAdmin ? '/students' : home);

    const fullName = student ? `${student.first_name} ${student.last_name || ''}`.trim() : '';
    const avatarText = student
        ? `${student.first_name?.charAt(0) || ''}${student.last_name?.charAt(0) || ''}`.toUpperCase() : '';

    return (
        <Layout>
            <Breadcrumb
                // CHANGED: the trail depends on the role (only admin has a Students list)
                trail={
                    isAdmin
                        ? [
                            { label: 'Dashboard', onClick: () => navigate(home) },
                            { label: 'Students', onClick: goBack },
                        ]
                        : [{ label: 'Dashboard', onClick: () => navigate(home) }]
                }
                current={isAdmin ? 'Student Profile' : 'Profile'}
                onHome={() => navigate(home)}
                action={
                    <button type="button" onClick={goBack} className={ghostBtn}>
                        <ArrowLeftIcon className="h-4 w-4" />
                        {isAdmin ? 'Back to Students' : 'Back to Dashboard'}
                    </button>
                }
            />

            {loading ? (
                <div className={`${cardClass} py-16 text-center text-sm text-slate-400`}>Loading profile....</div>
            ) : error ? (
                <div className={`${cardClass} py-16 text-center`}>
                    <p className="text-sm text-red-600">{error}</p>
                    <button type="button" onClick={goBack} className="mt-3 text-sm text-blue-600 hover:underline">
                        Go back
                    </button>
                </div>
            ) : (
                <>
                    {/* Hero card */}
                    <div className="relative mb-6 overflow-hidden rounded-3xl p-7 text-white shadow-xl shadow-blue-900/10 sm:p-9" style={heroStyle}>
                        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
                        <div className="pointer-events-none absolute -bottom-24 right-28 h-56 w-56 rounded-full bg-white/5" />

                        <div className="relative flex flex-wrap items-center justify-between gap-6">
                            <div className="flex items-center gap-5">
                                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-2xl font-bold ring-1 ring-white/30 backdrop-blur">
                                    {avatarText || '?'}
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{fullName}</h1>
                                    <p className="mt-0.5 font-mono text-sm text-blue-100">{student.enrollment_no}</p>
                                    <div className="mt-3 flex flex-wrap items-center gap-2">
                                        {student.course && (
                                            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium">{student.course}</span>
                                        )}
                                        {student.class_name && (
                                            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium">Class {student.class_name}</span>
                                        )}
                                        {student.division && (
                                            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium">Div {student.division}</span>
                                        )}
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-medium text-emerald-50 ring-1 ring-emerald-300/30">
                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                                            {student.status === 'inactive' ? 'Inactive' : 'Active'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* CHANGED: the Edit button is only for the admin */}
                            {isAdmin && (
                                <button
                                    type="button"
                                    onClick={() => navigate(`/students/${id}/edit`)}
                                    className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-blue-700 shadow-sm transition hover:bg-blue-50"
                                >
                                    <EditIcon className="h-4 w-4" />
                                    Edit Student
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Detail cards */}
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                        <Card title="Personal" icon={<UserIcon className="h-5 w-5" />}>
                            <Row label="Full Name" value={fullName} />
                            <Row label="Email" value={student.email} />
                            <Row label="Phone" value={student.phone} />
                            <Row label="Date of birth" value={formatDate(student.date_of_birth)} />
                            <Row label="Gender" value={student.gender} />
                        </Card>

                        <Card title="Address" icon={<PinIcon className="h-5 w-5" />}>
                            <Row label="Address" value={student.address} />
                            <Row label="City" value={student.city} />
                            <Row label="State" value={student.state} />
                            <Row label="Pincode" value={student.pincode} />
                        </Card>

                        <Card title="Academic" icon={<BookIcon className="h-5 w-5" />}>
                            <Row label="Enrollment no." value={student.enrollment_no} />
                            <Row label="Course" value={student.course} />
                            <Row label="Class" value={student.class_name} />
                            <Row label="Division" value={student.division} />
                            <Row label="Admission Date" value={formatDate(student.admission_date)} />
                        </Card>
                    </div>
                </>
            )}
        </Layout>
    );
}

export default StudentProfile;