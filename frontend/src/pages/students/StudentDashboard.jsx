// src/pages/students/StudentDashboard.jsx
// Shown only to people who log in with the Student role.
// It loads the student's own record to show enrollment number, course and contact details.
// CHANGED: the record now comes from GET /api/auth/profile (which only ever returns the logged-in student's OWN row).
//   Before it used GET /api/students/:id, which answered 401 for a student, so enrollment no. and phone showed "-".
// If the record cannot be loaded, the page still works and shows the name and email from the login.
// CHANGED: attendance, results and courses are now real links (before: "Coming soon" cards).
//   Documents stays "Soon" because that module is not built yet.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import HeroBanner from '../../components/common/HeroBanner';
import {
    ArrowRightIcon,
    BookIcon,
    CalendarIcon,
    ChartIcon,
    FolderIcon,
    IdCardIcon,
    KeyIcon,
    MailIcon,
    PhoneIcon,
    UserIcon,
} from '../../components/common/Icons';
import { cardClass, heroBtn, heroBtnGhost } from '../../components/common/ui';
import useAuth from '../../hooks/useAuth';
import api from '../../services/api'; // CHANGED: replaces the studentService import

function InfoRow({ icon, label, value }) {
    const Icon = icon;
    return (
        <div className="flex items-center gap-4 py-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
                <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
                <p className="text-xs text-slate-400">{label}</p>
                <p className="truncate text-sm font-medium text-slate-800">{value || '-'}</p>
            </div>
        </div>
    );
}

function StudentDashboard() {
    const { user } = useAuth();
    const [student, setStudent] = useState(null);

    useEffect(() => {
        let alive = true;
        const load = async () => {
            if (!user?.student_id) return;
            try {
                const res = await api.get('/auth/profile');
                if (alive) setStudent(res.data?.profile || null);
            } catch {
                // The page still works without the record, so no error screen here
            }
        };
        load();
        return () => {
            alive = false;
        };
    }, [user?.student_id]);

    const firstName = String(user?.name || student?.first_name || 'Student').split(' ')[0];
    const chips = [
        student?.course,
        student?.class_name ? `Class ${student.class_name}` : null,
        student?.division ? `Div ${student.division}` : null,
    ].filter(Boolean);

    // CHANGED: real links. "soon: true" is only used for the Documents module.
    const tools = [
        { to: '/attendance/report', title: 'My Attendance', text: 'Your attendance percentage and history.', icon: CalendarIcon, tone: 'bg-blue-50 text-blue-600' },
        { to: '/marks', title: 'My Results', text: 'Subject-wise marks and semester results.', icon: ChartIcon, tone: 'bg-emerald-50 text-emerald-600' },
        { to: '/classes', title: 'Courses', text: 'See all your subjects and their details.', icon: BookIcon, tone: 'bg-amber-50 text-amber-600' },
        { title: 'Documents', text: 'Marksheets, certificates and fee receipts.', icon: FolderIcon, tone: 'bg-violet-50 text-violet-600', soon: true },
    ];

    return (
        <Layout>
            <HeroBanner
                eyebrow="Student Panel"
                title={`Welcome, ${firstName}`}
                subtitle={
                    student?.enrollment_no
                        ? `Enrollment No. ${student.enrollment_no}`
                        : 'Everything about your studies in one place.'
                }
                chips={chips}
            >
                {user?.student_id && (
                    <Link to={`/students/${user.student_id}`} className={`${heroBtn} shine-hover`}>
                        <UserIcon className="h-4 w-4" />
                        View My Profile
                    </Link>
                )}
                <Link to="/changePassword" className={heroBtnGhost}>
                    <KeyIcon className="h-4 w-4" />
                    Change Password
                </Link>
            </HeroBanner>

            {/* "stagger" makes the cards appear one after another */}
            <div className="stagger mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
                {/* my details */}
                <div className={`${cardClass} p-6`}>
                    <h3 className="font-bold text-slate-900">My details</h3>
                    <div className="mt-2 divide-y divide-slate-100">
                        <InfoRow icon={IdCardIcon} label="Enrollment no." value={student?.enrollment_no} />
                        <InfoRow icon={MailIcon} label="Email" value={student?.email || user?.email} />
                        <InfoRow icon={PhoneIcon} label="Phone" value={student?.phone} />
                    </div>
                </div>

                {/* tools */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-2">
                    {tools.map((tool) => {
                        const Icon = tool.icon;

                        if (tool.soon) {
                            return (
                                <div key={tool.title} className={`${cardClass} relative p-5 opacity-80`}>
                                    <span className="absolute right-3 top-3 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                                        Soon
                                    </span>
                                    <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tool.tone}`}>
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <h4 className="mt-4 font-semibold text-slate-900">{tool.title}</h4>
                                    <p className="mt-1 text-sm leading-relaxed text-slate-500">{tool.text}</p>
                                </div>
                            );
                        }

                        return (
                            <Link
                                key={tool.title}
                                to={tool.to}
                                className={`${cardClass} group p-5 transition duration-200 hover:-translate-y-1 hover:shadow-lg`}
                            >
                                <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tool.tone}`}>
                                    <Icon className="h-5 w-5" />
                                </div>
                                <h4 className="mt-4 font-semibold text-slate-900">{tool.title}</h4>
                                <p className="mt-1 text-sm leading-relaxed text-slate-500">{tool.text}</p>
                                <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-blue-600">
                                    Open
                                    <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </Layout>
    );
}

export default StudentDashboard;