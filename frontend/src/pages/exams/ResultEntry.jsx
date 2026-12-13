// pages/exams/ResultEntry.jsx
// Faculty screen: enter the marks of one student for one subject (the admin does not handle marks).
// The grade is calculated by the backend, so only marks are typed here.
//
// CHANGED: the logic is the same as before. Only these things changed:
//   1) wrapped in the shared <Layout> with the shared Breadcrumb / PageHeader / FormField styles
//   2) the file is now named ResultEntry.jsx (with a capital R). It was resultEntry.jsx, which works on Windows
//      but breaks on Linux servers, because AppRoutes imports "ResultEntry".
//   3) the marks check also stops "max marks = 0"

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { getAllClasses } from '../../services/classService';
import { addMarks } from '../../services/examService';
import Layout from '../../components/layout/Layout';
import Breadcrumb from '../../components/common/Breadcrumb';
import PageHeader from '../../components/common/PageHeader';
import FormField from '../../components/common/FormField';
import { PlusIcon } from '../../components/common/Icons';
import { cardClass, ghostBtn, inputClass, primaryBtn } from '../../components/common/ui';
import useAuth from '../../hooks/useAuth';
import { homeForRole } from '../../utils/roleRoutes';

const SEMESTERS = Array.from({ length: 8 }, (_, i) => `Semester ${i + 1}`);
const EXAM_TYPES = ['Internal', 'Midterm', 'Final'];

const emptyForm = {
    studentId: '',
    courseId: '',
    semester: '',
    examType: 'Final',
    marksObtained: '',
    maxMarks: '100',
};

function ResultEntry() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const home = homeForRole(user?.role) || '/';

    const [students, setStudents] = useState([]);
    const [courses, setCourses] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState(null); // { type: 'success' | 'error', text }

    // Fill the student and course dropdowns when the page opens
    useEffect(() => {
        const loadData = async () => {
            try {
                const [courseList, studentRes] = await Promise.all([getAllClasses(), api.get('/students')]);
                setCourses(courseList);
                setStudents(studentRes.data);
            } catch (error) {
                console.error('Error fetching data:', error);
                setMessage({ type: 'error', text: 'Could not load students or courses. Is the backend running?' });
            }
        };

        loadData();
    }, []);

    // One handler for every input: the field name decides which value changes
    const handleChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(null);

        const obtained = Number(form.marksObtained);
        const max = Number(form.maxMarks);

        // Basic checks before calling the backend
        // CHANGED: max marks of 0 is also rejected (a percentage cannot be calculated from 0)
        if (obtained < 0 || max <= 0) {
            setMessage({ type: 'error', text: 'Please enter valid numeric values for marks.' });
            return;
        }

        if (obtained > max) {
            setMessage({ type: 'error', text: 'Marks obtained must be between 0 and maximum marks.' });
            return;
        }

        setSaving(true);
        try {
            await addMarks({
                studentId: form.studentId,
                courseId: form.courseId,
                semester: form.semester,
                examType: form.examType,
                marksObtained: obtained,
                maxMarks: max,
            });
            setMessage({ type: 'success', text: 'Marks added successfully.' });
            setForm(emptyForm); // Reset the form after successful submission
        } catch (error) {
            console.error('Error adding marks:', error);
            setMessage({ type: 'error', text: 'Could not add marks. Is the backend running?' });
        } finally {
            setSaving(false);
        }
    };

    return (
        <Layout>
            <Breadcrumb
                trail={[
                    { label: 'Dashboard', onClick: () => navigate(home) },
                    { label: 'Results', onClick: () => navigate('/marks') },
                ]}
                current="Enter Marks"
                onHome={() => navigate(home)}
            />

            <PageHeader
                icon={<PlusIcon className="h-8 w-8" />}
                title="Enter Marks"
                subtitle="Add the marks of a student for one subject."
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

            <form onSubmit={handleSubmit} className={`${cardClass} max-w-4xl p-6 sm:p-8`}>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <FormField label="Student" required>
                        <select name="studentId" value={form.studentId} onChange={handleChange} required className={inputClass}>
                            <option value="">Select student</option>
                            {students.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.first_name} {s.last_name} ({s.enrollment_no})
                                </option>
                            ))}
                        </select>
                    </FormField>

                    <FormField label="Course / Subject" required>
                        <select name="courseId" value={form.courseId} onChange={handleChange} required className={inputClass}>
                            <option value="">Select course</option>
                            {courses.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.courseName} ({c.courseCode})
                                </option>
                            ))}
                        </select>
                    </FormField>

                    <FormField label="Semester" required>
                        <select name="semester" value={form.semester} onChange={handleChange} required className={inputClass}>
                            <option value="">Select semester</option>
                            {SEMESTERS.map((sem) => (
                                <option key={sem} value={sem}>
                                    {sem}
                                </option>
                            ))}
                        </select>
                    </FormField>

                    <FormField label="Exam type" required>
                        <select name="examType" value={form.examType} onChange={handleChange} required className={inputClass}>
                            {EXAM_TYPES.map((type) => (
                                <option key={type} value={type}>
                                    {type}
                                </option>
                            ))}
                        </select>
                    </FormField>

                    <FormField label="Marks obtained" required>
                        <input
                            type="number"
                            name="marksObtained"
                            value={form.marksObtained}
                            onChange={handleChange}
                            min="0"
                            step="0.5"
                            required
                            placeholder="e.g. 75"
                            className={inputClass}
                        />
                    </FormField>

                    <FormField label="Maximum marks" required>
                        <input
                            type="number"
                            name="maxMarks"
                            value={form.maxMarks}
                            onChange={handleChange}
                            min="1"
                            required
                            className={inputClass}
                        />
                    </FormField>
                </div>

                <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-6">
                    <button
                        type="button"
                        onClick={() => {
                            setForm(emptyForm);
                            setMessage(null);
                        }}
                        className={ghostBtn}
                    >
                        Reset
                    </button>
                    <button type="submit" disabled={saving} className={primaryBtn}>
                        {saving ? 'Saving...' : 'Save Marks'}
                    </button>
                </div>
            </form>
        </Layout>
    );
}

export default ResultEntry;