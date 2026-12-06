// src/pages/students/StudentDashboard.jsx
// REPLACES the earlier plain student dashboard. Shown only to people who log in with the Student role.
// It loads the student's own record (by student_id) to show enrollment number, course and contact details.
// If the record cannot be loaded, the page still works and shows the name and email from the login.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import HeroBanner from '../../components/common/HeroBanner';
import {
    ArrowRightIcon,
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
import { getStudentById } from '../../services/studentService';

const SOON_TOOLS = [
    { title: 'Attendance', text: 'Your attendance percentage and history.', icon: CalendarIcon, tone: 'bg-blue-50 text-blue-600' },
    { title: 'Marks & Results', text: 'Subject-wise marks and semester results.', icon: ChartIcon, tone: 'bg-emerald-50 text-emerald-600' },
    { title: 'Documents', text: 'Marksheets, certificates and fee receipts.', icon: FolderIcon, tone: 'bg-violet-50 text-violet-600' },
];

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
                const data = await getStudentById(user.student_id);
                if (alive) setStudent(data);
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
                    <Link to={`/students/${user.student_id}`} className={heroBtn}>
                        <UserIcon className="h-4 w-4" />
                        View My Profile
                    </Link>
                )}
                <Link to="/changePassword" className={heroBtnGhost}>
                    <KeyIcon className="h-4 w-4" />
                    Change Password
                </Link>
            </HeroBanner>

            <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
                {/* my details */}
                <div className={`${cardClass} p-6`}>
                    <h3 className="font-bold text-slate-900">My details</h3>
                    <div className="mt-2 divide-y divide-slate-100">
                        <InfoRow icon={IdCardIcon} label="Enrollment no." value={student?.enrollment_no} />
                        <InfoRow icon={MailIcon} label="Email" value={student?.email || user?.email} />
                        <InfoRow icon={PhoneIcon} label="Phone" value={student?.phone} />
                    </div>
                </div>

                {/* coming soon tools */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:col-span-2">
                    {SOON_TOOLS.map((tool) => {
                        const Icon = tool.icon;
                        return (
                            <div key={tool.title} className={`${cardClass} relative p-5`}>
                                <span className="absolute right-3 top-3 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                                    Soon
                                </span>
                                <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tool.tone}`}>
                                    <Icon className="h-5 w-5" />
                                </div>
                                <h4 className="mt-4 font-semibold text-slate-900">{tool.title}</h4>
                                <p className="mt-1 text-sm leading-relaxed text-slate-500">{tool.text}</p>
                                <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-slate-400">
                                    Not available yet
                                    <ArrowRightIcon className="h-4 w-4" />
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </Layout>
    );
}

export default StudentDashboard;