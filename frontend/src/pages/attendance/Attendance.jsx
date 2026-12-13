// pages/attendance/Attendance.jsx
// Faculty screen: pick a course and a date, mark every student's status, then save.
// CHANGED: this page is for the faculty only (the admin does not handle attendance), see the routes in App.jsx.
//
// CHANGED (bugs fixed):
//   1) "Mark all present" called markAll(), which does not exist. It now calls handleSetAll().
//   2) The search used s.name and s.enrollmentNumber (students do not have those fields), so typing in the search
//      box crashed the page. It now searches first_name, last_name and enrollment_no.
// CHANGED (look): the page is wrapped in the shared <Layout> and uses the shared Breadcrumb, PageHeader and StatCard.

import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { getAllClasses } from '../../services/classService';
import { getDailyAttendance, markAttendance } from '../../services/attendanceService';
import AttendanceForm from '../../components/attendance/AttendanceForm';
import AttendanceTable from '../../components/attendance/AttendanceTable';
import Layout from '../../components/layout/Layout';
import Breadcrumb from '../../components/common/Breadcrumb';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import { CalendarIcon, CheckIcon, ClockIcon, SearchIcon, XIcon } from '../../components/common/Icons';
import { cardClass, ghostBtn, inputClass, primaryBtn } from '../../components/common/ui';
import useAuth from '../../hooks/useAuth';
import { homeForRole } from '../../utils/roleRoutes';

// Today's date as YYYY-MM-DD in the local timezone (toISOString alone would use UTC)
const today = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
};

function Attendance() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const home = homeForRole(user?.role) || '/';

    const [courses, setCourses] = useState([]);
    const [students, setStudents] = useState([]);
    const [courseId, setCourseId] = useState('');
    const [date, setDate] = useState(today());
    const [statuses, setStatuses] = useState({}); // { studentId: 'present' | 'absent' | 'late' }
    const [search, setSearch] = useState('');
    const [loaded, setLoaded] = useState(false); // true once the student list is shown
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null); // { type: 'success' | 'error', text }

    // Load courses and active students once, when the page opens
    useEffect(() => {
        const loadCourses = async () => {
            try {
                const [courseList, studentRes] = await Promise.all([getAllClasses(), api.get('/students')]);
                setCourses(courseList);
                setStudents(studentRes.data);
            } catch (err) {
                setMessage({ type: 'error', text: 'Could not load courses or students. Is the backend running?' });
            }
        };
        loadCourses();
    }, []);

    // Changing the course or date means the shown list is outdated, so hide it
    const handleCourseChange = (value) => {
        setCourseId(value);
        setLoaded(false);
    };
    const handleDateChange = (value) => {
        setDate(value);
        setLoaded(false);
    };

    // Everyone starts as "present"; already saved records for this day override that
    const handleLoad = async () => {
        setLoading(true);
        setMessage(null);
        try {
            const records = await getDailyAttendance(courseId, date);
            const map = {};
            students.forEach((s) => {
                map[s.id] = 'present';
            });
            records.forEach((r) => {
                map[r.studentId] = r.status;
            });
            setStatuses(map);
            setLoaded(true);
        } catch (err) {
            setMessage({ type: 'error', text: 'Could not load attendance records.' });
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = (studentId, status) => {
        setStatuses((prev) => ({ ...prev, [studentId]: status }));
    };

    // Set the same status for every student with one click
    const handleSetAll = (status) => {
        const map = {};
        students.forEach((s) => {
            map[s.id] = status;
        });
        setStatuses(map);
    };

    // The backend saves one student per request, so send them all together
    const handleSave = async () => {
        setSaving(true);
        setMessage(null);
        try {
            await Promise.all(
                students.map((s) =>
                    markAttendance({
                        studentId: s.id,
                        courseId: Number(courseId),
                        date,
                        status: statuses[s.id] || 'present',
                    })
                )
            );
            setMessage({ type: 'success', text: 'Attendance saved successfully.' });
        } catch (err) {
            setMessage({ type: 'error', text: 'Could not save attendance. Is the backend running?' });
        } finally {
            setSaving(false);
        }
    };

    // CHANGED (BUG 2): search by name or enrollment number, using the real student field names
    const visibleStudents = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return students;
        return students.filter((s) => {
            const fullName = `${s.first_name || ''} ${s.last_name || ''}`.toLowerCase();
            return fullName.includes(q) || String(s.enrollment_no || '').toLowerCase().includes(q);
        });
    }, [search, students]);

    const count = (status) => students.filter((s) => statuses[s.id] === status).length;

    return (
        <Layout>
            <Breadcrumb
                trail={[{ label: 'Dashboard', onClick: () => navigate(home) }]}
                current="Attendance"
                onHome={() => navigate(home)}
                action={
                    <button type="button" onClick={() => navigate('/attendance/report')} className={ghostBtn}>
                        View Reports
                    </button>
                }
            />

            <PageHeader
                icon={<CalendarIcon className="h-8 w-8" />}
                title="Attendance"
                subtitle="Mark daily attendance for a course."
            />

            {message && (
                <div
                    className={`mb-5 rounded-xl border px-4 py-3 text-sm ${message.type === 'success'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-red-200 bg-red-50 text-red-700'
                        }`}
                >
                    {message.text}
                </div>
            )}

            <AttendanceForm
                courses={courses}
                courseId={courseId}
                date={date}
                onCourseChange={handleCourseChange}
                onDateChange={handleDateChange}
                onLoad={handleLoad}
                loading={loading}
            />

            {loaded && (
                <>
                    {/* Summary boxes */}
                    <div className="stagger mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
                        <StatCard label="Present" value={count('present')} tone="emerald" icon={<CheckIcon className="h-6 w-6" />} />
                        <StatCard label="Absent" value={count('absent')} tone="amber" icon={<XIcon className="h-6 w-6" />} />
                        <StatCard label="Late" value={count('late')} tone="violet" icon={<ClockIcon className="h-6 w-6" />} />
                    </div>

                    <div className={`${cardClass} mt-6 overflow-hidden`}>
                        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-5">
                            <div className="relative min-w-[220px] flex-1">
                                <SearchIcon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search by name or enrollment no."
                                    className={`${inputClass} pl-11`}
                                />
                            </div>
                            {/* CHANGED (BUG 1): was markAll('present'), which does not exist */}
                            <button type="button" onClick={() => handleSetAll('present')} className={ghostBtn}>
                                Mark all present
                            </button>
                            <button type="button" onClick={() => handleSetAll('absent')} className={ghostBtn}>
                                Mark all absent
                            </button>
                            <button type="button" onClick={handleSave} disabled={saving} className={primaryBtn}>
                                {saving ? 'Saving...' : 'Save Attendance'}
                            </button>
                        </div>
                        <AttendanceTable
                            students={visibleStudents}
                            statuses={statuses}
                            onStatusChange={handleStatusChange}
                        />
                    </div>
                </>
            )}
        </Layout>
    );
}

export default Attendance;