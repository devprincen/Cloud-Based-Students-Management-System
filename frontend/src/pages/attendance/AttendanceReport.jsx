// pages/attendance/AttendanceReport.jsx
// Pick a student and a course to see the attendance percentage and the full history.
//
// CHANGED (role aware): the faculty pick any student from the list (the admin does not use this page).
//   A STUDENT does not get the student dropdown at all: the page automatically uses their own student_id,
//   so a student can only ever see their own attendance.
// CHANGED (look): wrapped in the shared <Layout>, shared Breadcrumb / PageHeader / StatCard, progress bar.

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { getAllClasses } from '../../services/classService';
import { getAttendancePercentage, getAttendanceHistory } from '../../services/attendanceService';
import Layout from '../../components/layout/Layout';
import Breadcrumb from '../../components/common/Breadcrumb';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import FormField from '../../components/common/FormField';
import { CalendarIcon, CheckIcon, ChartIcon, ClockIcon } from '../../components/common/Icons';
import { cardClass, inputClass, primaryBtn } from '../../components/common/ui';
import useAuth from '../../hooks/useAuth';
import { homeForRole, normalizeRoleName } from '../../utils/roleRoutes';

const BADGE = {
    present: 'bg-emerald-50 text-emerald-700',
    absent: 'bg-red-50 text-red-700',
    late: 'bg-amber-50 text-amber-700',
};

function AttendanceReport() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const role = normalizeRoleName(user?.role);
    const home = homeForRole(role) || '/';
    const isStudent = role === 'student'; // CHANGED: a student only sees their own report

    const [students, setStudents] = useState([]);
    const [courses, setCourses] = useState([]);
    const [studentId, setStudentId] = useState(isStudent ? String(user?.student_id || '') : '');
    const [courseId, setCourseId] = useState('');
    const [summary, setSummary] = useState(null); // percentage data from the backend
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Fill the dropdowns when the page opens (a student does not need the students list)
    useEffect(() => {
        const loadData = async () => {
            try {
                if (isStudent) {
                    setCourses(await getAllClasses());
                } else {
                    const [courseList, studentRes] = await Promise.all([getAllClasses(), api.get('/students')]);
                    setCourses(courseList);
                    setStudents(studentRes.data);
                }
            } catch (err) {
                setError('Could not load students or courses. Is the backend running?');
            }
        };
        loadData();
    }, [isStudent]);

    const handleShow = async () => {
        setLoading(true);
        setError('');
        try {
            const [percentage, records] = await Promise.all([
                getAttendancePercentage(studentId, courseId),
                getAttendanceHistory(studentId, courseId),
            ]);
            setSummary(percentage);
            setHistory(records);
        } catch (err) {
            setError('Could not load the report.');
        } finally {
            setLoading(false);
        }
    };

    // Show the course name instead of its id in the history table
    const courseName = (id) => courses.find((c) => c.id === id)?.courseName || `Course ${id}`;

    const lowAttendance = summary && summary.percentage < 75; // below 75% is flagged

    return (
        <Layout>
            <Breadcrumb
                trail={
                    isStudent
                        ? [{ label: 'Dashboard', onClick: () => navigate(home) }]
                        : [
                            { label: 'Dashboard', onClick: () => navigate(home) },
                            { label: 'Attendance', onClick: () => navigate('/attendance') },
                        ]
                }
                current={isStudent ? 'My Attendance' : 'Report'}
                onHome={() => navigate(home)}
            />

            <PageHeader
                icon={<ChartIcon className="h-8 w-8" />}
                title={isStudent ? 'My Attendance' : 'Attendance Report'}
                subtitle={isStudent ? 'Your attendance percentage and history in a course.' : 'Percentage and history of a student in a course.'}
            />

            {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
            )}

            {/* Filters */}
            <div className={`${cardClass} p-5`}>
                <div className={`grid grid-cols-1 items-end gap-4 ${isStudent ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
                    {/* CHANGED: the student dropdown is hidden for students */}
                    {!isStudent && (
                        <FormField label="Student">
                            <select value={studentId} onChange={(e) => setStudentId(e.target.value)} className={inputClass}>
                                <option value="">Select student</option>
                                {students.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.first_name} {s.last_name} ({s.enrollment_no})
                                    </option>
                                ))}
                            </select>
                        </FormField>
                    )}
                    <FormField label="Course / Subject">
                        <select value={courseId} onChange={(e) => setCourseId(e.target.value)} className={inputClass}>
                            <option value="">Select course</option>
                            {courses.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.courseName} ({c.courseCode})
                                </option>
                            ))}
                        </select>
                    </FormField>
                    <button
                        type="button"
                        onClick={handleShow}
                        disabled={!studentId || !courseId || loading}
                        className={primaryBtn}
                    >
                        {loading ? 'Loading...' : 'Show Report'}
                    </button>
                </div>
                {isStudent && !user?.student_id && (
                    <p className="mt-3 text-sm text-amber-700">Your account is not linked to a student record. Please contact the admin.</p>
                )}
            </div>

            {summary && (
                <>
                    {/* Summary boxes */}
                    <div className="stagger mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
                        <StatCard label="Total classes" value={summary.totalClasses} tone="blue" icon={<CalendarIcon className="h-6 w-6" />} />
                        <StatCard label="Present" value={summary.present} tone="emerald" icon={<CheckIcon className="h-6 w-6" />} />
                        <StatCard
                            label={lowAttendance ? 'Attendance (below 75%)' : 'Attendance'}
                            value={`${summary.percentage}%`}
                            tone={lowAttendance ? 'amber' : 'violet'}
                            icon={<ClockIcon className="h-6 w-6" />}
                        />
                    </div>

                    {/* progress bar */}
                    <div className={`${cardClass} mt-6 p-6`}>
                        <div className="mb-2 flex items-center justify-between text-sm">
                            <span className="font-medium text-slate-700">Attendance progress</span>
                            <span className={`font-semibold ${lowAttendance ? 'text-red-600' : 'text-emerald-600'}`}>
                                {summary.percentage}%
                            </span>
                        </div>
                        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                            <div
                                className={`h-full rounded-full transition-all duration-700 ${lowAttendance ? 'bg-red-500' : 'bg-emerald-500'}`}
                                style={{ width: `${Math.min(Number(summary.percentage) || 0, 100)}%` }}
                            />
                        </div>
                        <p className="mt-2 text-xs text-slate-400">The minimum required attendance is 75%.</p>
                    </div>

                    {/* History table */}
                    <div className={`${cardClass} mt-6 overflow-hidden`}>
                        {history.length === 0 ? (
                            <div className="p-10 text-center text-sm text-slate-500">No attendance records yet.</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500">
                                        <tr>
                                            <th className="px-6 py-3.5 font-semibold">Date</th>
                                            <th className="px-6 py-3.5 font-semibold">Course</th>
                                            <th className="px-6 py-3.5 font-semibold">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {history.map((r) => (
                                            <tr key={r.id} className="transition hover:bg-blue-50/40">
                                                <td className="px-6 py-3.5 text-slate-700">{new Date(r.date).toLocaleDateString('en-IN')}</td>
                                                <td className="px-6 py-3.5 text-slate-700">{courseName(r.courseId)}</td>
                                                <td className="px-6 py-3.5">
                                                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${BADGE[r.status]}`}>
                                                        {r.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </>
            )}
        </Layout>
    );
}

export default AttendanceReport;