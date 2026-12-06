// src/pages/faculty/FacultyDashboard.jsx
// REPLACES the earlier plain faculty dashboard. Shown only to people who log in with the Faculty role.
// The tool cards are marked "Coming soon" until the Attendance / Marks / Subjects pages are connected.

import { Link } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import HeroBanner from '../../components/common/HeroBanner';
import { heroBtn } from '../../components/common/ui';
import { BookIcon, CalendarIcon, ChartIcon, KeyIcon, ArrowRightIcon } from '../../components/common/Icons';
import { cardClass } from '../../components/common/ui';
import useAuth from '../../hooks/useAuth';

const TOOLS = [
    { title: 'Attendance', text: 'Mark daily attendance and review monthly reports.', icon: CalendarIcon, tone: 'bg-blue-50 text-blue-600' },
    { title: 'Marks & Results', text: 'Enter marks subject-wise and publish semester results.', icon: ChartIcon, tone: 'bg-emerald-50 text-emerald-600' },
    { title: 'Subjects', text: 'See the subjects assigned to you and their details.', icon: BookIcon, tone: 'bg-violet-50 text-violet-600' },
];

function FacultyDashboard() {
    const { user } = useAuth();
    const firstName = String(user?.name || 'Faculty').split(' ')[0];

    return (
        <Layout>
            <HeroBanner
                eyebrow="Faculty Panel"
                title={`Welcome, ${firstName}`}
                subtitle="Your teaching tools live here. Attendance, marks and subjects will appear on this page as soon as they are switched on."
                chips={user?.email ? [user.email] : []}
            >
                <Link to="/changePassword" className={heroBtn}>
                    <KeyIcon className="h-4 w-4" />
                    Change Password
                </Link>
            </HeroBanner>

            <h3 className="mb-4 mt-10 text-lg font-bold text-slate-900">Your tools</h3>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {TOOLS.map((tool) => {
                    const Icon = tool.icon;
                    return (
                        <div key={tool.title} className={`${cardClass} relative overflow-hidden p-6`}>
                            <span className="absolute right-4 top-4 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                Coming soon
                            </span>
                            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tool.tone}`}>
                                <Icon className="h-6 w-6" />
                            </div>
                            <h4 className="mt-5 font-semibold text-slate-900">{tool.title}</h4>
                            <p className="mt-1 text-sm leading-relaxed text-slate-500">{tool.text}</p>
                            <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-slate-400">
                                Not available yet
                                <ArrowRightIcon className="h-4 w-4" />
                            </span>
                        </div>
                    );
                })}
            </div>
        </Layout>
    );
}

export default FacultyDashboard;