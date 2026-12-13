// pages/exams/ExamResults.jsx
// Pick a student and a semester to see subject-wise marks, the overall result,
// and (faculty only) correct any marks entry that was typed wrongly.
//
// CHANGED (bugs fixed in this file):
//   1) The import was getSemesterResult, but examService exports getSemesterResults (with an s).
//   2) setloading() was written with a small "l" in two places (the state setter is setLoading).
//   3) The row id was read as row.Id (capital I). The data has row.id.
//   4) startEdit read row.obtainedMarks, but the data field is row.marksObtained.
//   5) saveEdit(row.id) passed only an id, but saveEdit expects the whole row.
//   6) The file exported "ExamResult" while the component is named ExamResults, so the export crashed.
//   7) The semester list used "semester 1" (small s) but ResultEntry saves "Semester 1" (capital S). Both now use "Semester N".
// CHANGED (role aware): a STUDENT sees only their own result (no student dropdown) and cannot edit marks.
// CHANGED (look): wrapped in the shared <Layout> with the shared components.

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { getAllClasses } from '../../services/classService';
// CHANGED (BUG 1): the real name of the function in examService.js
import { getSemesterResults, updateMarks } from '../../services/examService';
import Layout from '../../components/layout/Layout';
import Breadcrumb from '../../components/common/Breadcrumb';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import FormField from '../../components/common/FormField';
import { BookIcon, CapIcon, ChartIcon, CheckIcon } from '../../components/common/Icons';
import { cardClass, ghostBtn, inputClass, primaryBtn } from '../../components/common/ui';
import useAuth from '../../hooks/useAuth';
import { homeForRole, normalizeRoleName } from '../../utils/roleRoutes';

// CHANGED (BUG 7): "Semester 1" ... "Semester 8", same spelling as ResultEntry
const SEMESTERS = Array.from({ length: 8 }, (_, i) => `Semester ${i + 1}`);

// Badge colors for each grade
const gradeBadge = (grade) => {
    if (grade === 'A+' || grade === 'A') return 'bg-emerald-50 text-emerald-700';
    if (grade === 'B+' || grade === 'B') return 'bg-amber-50 text-amber-700';
    if (grade === 'C+' || grade === 'C') return 'bg-yellow-50 text-yellow-700';
    if (grade === 'D' || grade === 'E') return 'bg-red-50 text-red-700';
    return 'bg-slate-50 text-slate-700'; // for F or any other grade
};

// CHANGED (BUG 6): the component name now matches the export at the bottom
function ExamResults() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const role = normalizeRoleName(user?.role);
    const home = homeForRole(role) || '/';
    const isStudent = role === 'student'; // CHANGED: a student only sees their own result and cannot edit

    const [students, setStudents] = useState([]);
    const [courses, setCourses] = useState([]);
    const [studentId, setStudentId] = useState(isStudent ? String(user?.student_id || '') : '');
    const [semester, setSemester] = useState('');
    const [data, setData] = useState(null); // { subjects: [...], result: {...} }
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);

    // inline editing state: which row is open and its new values
    const [editingId, setEditingId] = useState(null);
    const [editObtained, setEditObtained] = useState('');
    const [editMax, setEditMax] = useState('');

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
                setMessage({ type: 'error', text: 'Could not load students or courses. Is the backend running?' });
            }
        };
        loadData();
    }, [isStudent]);

    const loadResult = async () => {
        setLoading(true); // CHANGED (BUG 2): was setloading
        setMessage(null);
        try {
            setData(await getSemesterResults(studentId, semester));
        } catch (err) {
            setMessage({ type: 'error', text: 'Could not load the result. Is the backend running?' });
        } finally {
            setLoading(false); // CHANGED (BUG 2): was setloading
        }
    };

    const startEdit = (row) => {
        setEditingId(row.id); // CHANGED (BUG 3): was row.Id
        setEditObtained(row.marksObtained); // CHANGED (BUG 4): was row.obtainedMarks
        setEditMax(row.maxMarks);
    };

    // save the corrected marks; the backend recalculates the grade
    const saveEdit = async (row) => {
        const obtained = Number(editObtained);
        const max = Number(editMax);
        if (obtained < 0 || max <= 0 || obtained > max) {
            setMessage({ type: 'error', text: 'Invalid marks. Obtained must be >= 0 and <= Max, and Max must be > 0.' });
            return;
        }
        try {
            await updateMarks(row.id, { marksObtained: obtained, maxMarks: max }); // CHANGED (BUG 3): was row.Id
            setEditingId(null);
            setMessage({ type: 'success', text: 'Marks updated successfully.' });
            await loadResult(); // refresh the table
        } catch (err) {
            setMessage({ type: 'error', text: 'Could not update marks. Is the backend running?' });
        }
    };

    const courseName = (id) => courses.find((c) => c.id === id)?.courseName || `Course ${id}`;

    const editInput = 'w-24 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100';

    return (
        <Layout>
            <Breadcrumb
                trail={[{ label: 'Dashboard', onClick: () => navigate(home) }]}
                current={isStudent ? 'My Results' : 'Results'}
                onHome={() => navigate(home)}
                action={
                    !isStudent && (
                        <button type="button" onClick={() => navigate('/marks/add')} className={ghostBtn}>
                            Enter Marks
                        </button>
                    )
                }
            />

            <PageHeader
                icon={<ChartIcon className="h-8 w-8" />}
                title={isStudent ? 'My Results' : 'Exam Results'}
                subtitle={isStudent ? 'Your subject-wise marks and overall grade.' : 'View the subject-wise marks and overall grade of a student.'}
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
                    <FormField label="Semester">
                        <select value={semester} onChange={(e) => setSemester(e.target.value)} className={inputClass}>
                            <option value="">Select semester</option>
                            {SEMESTERS.map((sem) => (
                                <option key={sem} value={sem}>
                                    {sem}
                                </option>
                            ))}
                        </select>
                    </FormField>
                    <button
                        type="button"
                        onClick={loadResult}
                        disabled={!studentId || !semester || loading}
                        className={primaryBtn}
                    >
                        {loading ? 'Loading...' : 'Show Result'}
                    </button>
                </div>
                {isStudent && !user?.student_id && (
                    <p className="mt-3 text-sm text-amber-700">Your account is not linked to a student record. Please contact the admin.</p>
                )}
            </div>

            {data && (
                <>
                    {/* Overall result boxes */}
                    <div className="stagger mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
                        <StatCard
                            label="Total marks"
                            value={`${data.result.totalObtained} / ${data.result.totalMax}`}
                            tone="blue"
                            icon={<BookIcon className="h-6 w-6" />}
                        />
                        <StatCard label="Percentage" value={`${data.result.percentage}%`} tone="emerald" icon={<CheckIcon className="h-6 w-6" />} />
                        <StatCard label="Overall grade" value={data.result.grade} tone="violet" icon={<CapIcon className="h-6 w-6" />} />
                    </div>

                    {/* Subject-wise table */}
                    <div className={`${cardClass} mt-6 overflow-hidden`}>
                        {data.subjects.length === 0 ? (
                            <div className="p-10 text-center text-sm text-slate-500">No marks entered for this semester yet.</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500">
                                        <tr>
                                            <th className="px-6 py-3.5 font-semibold">Subject</th>
                                            <th className="px-6 py-3.5 font-semibold">Exam</th>
                                            <th className="px-6 py-3.5 font-semibold">Obtained</th>
                                            <th className="px-6 py-3.5 font-semibold">Maximum</th>
                                            <th className="px-6 py-3.5 font-semibold">Grade</th>
                                            {/* CHANGED: students cannot edit, so they get no Action column */}
                                            {!isStudent && <th className="px-6 py-3.5 text-right font-semibold">Action</th>}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {data.subjects.map((row) => {
                                            const editing = editingId === row.id;
                                            return (
                                                <tr key={row.id} className="transition hover:bg-blue-50/40">
                                                    <td className="px-6 py-3.5 font-semibold text-slate-800">{courseName(row.courseId)}</td>
                                                    <td className="px-6 py-3.5 text-slate-600">{row.examType}</td>
                                                    <td className="px-6 py-3.5 text-slate-700">
                                                        {editing ? (
                                                            <input type="number" value={editObtained} onChange={(e) => setEditObtained(e.target.value)} className={editInput} />
                                                        ) : (
                                                            row.marksObtained
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-3.5 text-slate-700">
                                                        {editing ? (
                                                            <input type="number" value={editMax} onChange={(e) => setEditMax(e.target.value)} className={editInput} />
                                                        ) : (
                                                            row.maxMarks
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-3.5">
                                                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${gradeBadge(row.grade)}`}>
                                                            {row.grade}
                                                        </span>
                                                    </td>
                                                    {!isStudent && (
                                                        <td className="px-6 py-3.5 text-right">
                                                            {editing ? (
                                                                <div className="flex justify-end gap-3 text-xs font-semibold">
                                                                    {/* CHANGED (BUG 5): passes the whole row, not only row.id */}
                                                                    <button type="button" onClick={() => saveEdit(row)} className="text-blue-600 hover:underline">
                                                                        Save
                                                                    </button>
                                                                    <button type="button" onClick={() => setEditingId(null)} className="text-slate-500 hover:underline">
                                                                        Cancel
                                                                    </button>
                                                                </div>
                                                            ) : (
                                                                <button type="button" onClick={() => startEdit(row)} className="text-xs font-semibold text-blue-600 hover:underline">
                                                                    Edit
                                                                </button>
                                                            )}
                                                        </td>
                                                    )}
                                                </tr>
                                            );
                                        })}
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

// CHANGED (BUG 6): was "export default ExamResult" (a name that does not exist in this file)
export default ExamResults;