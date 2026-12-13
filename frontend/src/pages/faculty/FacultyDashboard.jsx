// src/pages/faculty/FacultyDashboard.jsx
// Shown only to people who log in with the Faculty role.
// CHANGED: the tool cards are now real links (attendance, reports, results, marks, courses).
//   Before, they were greyed out as "Coming soon".

import { Link } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import HeroBanner from '../../components/common/HeroBanner';
import {
    ArrowRightIcon,
    BookIcon,
    CalendarIcon,
    ChartIcon,
    KeyIcon,
    PlusIcon,
    ShieldIcon,
} from '../../components/common/Icons';
import { cardClass, heroBtn, heroBtnGhost } from '../../components/common/ui';
import useAuth from '../../hooks/useAuth';

const TOOLS = [
    { to: '/attendance', title: 'Attendance', text: 'Mark daily attendance for a course.', icon: CalendarIcon, tone: 'bg-blue-50 text-blue-600' },
    { to: '/attendance/report', title: 'Attendance Report', text: 'Percentage and history of any student.', icon: ChartIcon, tone: 'bg-cyan-50 text-cyan-600' },
    { to: '/marks/add', title: 'Enter Marks', text: 'Add the marks of a student for a subject.', icon: PlusIcon, tone: 'bg-emerald-50 text-emerald-600' },
    { to: '/marks', title: 'Results', text: 'Subject-wise marks and semester results.', icon: ChartIcon, tone: 'bg-violet-50 text-violet-600' },
    { to: '/classes', title: 'Courses', text: 'See all subjects and their details.', icon: BookIcon, tone: 'bg-amber-50 text-amber-600' },
    { to: '/profile', title: 'My Profile', text: 'Your Employee ID and work details.', icon: ShieldIcon, tone: 'bg-rose-50 text-rose-600' },
];

function FacultyDashboard() {
    const { user } = useAuth();
    const firstName = String(user?.name || 'Faculty').split(' ')[0];

    return (
        <Layout>
            <HeroBanner
                eyebrow="Faculty Panel"
                title={`Welcome, ${firstName}`}
                subtitle="Mark attendance, enter marks and keep track of your students from one place."
                chips={user?.email ? [user.email] : []}
            >
                <Link to="/attendance" className={`${heroBtn} shine-hover`}>
                    <CalendarIcon className="h-4 w-4" />
                    Mark Attendance
                </Link>
                <Link to="/changePassword" className={heroBtnGhost}>
                    <KeyIcon className="h-4 w-4" />
                    Change Password
                </Link>
            </HeroBanner>

            <h3 className="mb-4 mt-10 text-lg font-bold text-slate-900">Your tools</h3>
            {/* "stagger" makes the cards appear one after another */}
            <div className="stagger grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {TOOLS.map((tool) => {
                    const Icon = tool.icon;
                    return (
                        <Link
                            key={tool.title}
                            to={tool.to}
                            className={`${cardClass} group p-6 transition duration-200 hover:-translate-y-1 hover:shadow-lg`}
                        >
                            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tool.tone}`}>
                                <Icon className="h-6 w-6" />
                            </div>
                            <h4 className="mt-5 font-semibold text-slate-900">{tool.title}</h4>
                            <p className="mt-1 text-sm leading-relaxed text-slate-500">{tool.text}</p>
                            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-blue-600">
                                Open
                                <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </span>
                        </Link>
                    );
                })}
            </div>
        </Layout>
    );
}

export default FacultyDashboard;