// pages/classes/ClassDetails.jsx
// Details of one course, with edit, faculty assignment and delete.
//
// CHANGED (role aware): faculty and students can OPEN the page and read the details, but only the FACULTY see
//   "Edit Course", "Delete" and the "Assign faculty" box (ACCESS.manageCourses in utils/roles.js).
//   The admin does not manage courses and cannot open this page.
// CHANGED (safer): after update / assign the page now reads the course from either shape of the response
//   (res.data or the course itself), so it does not crash when the backend answers in the other shape.
// CHANGED (look): wrapped in the shared <Layout>; delete uses the ConfirmModal popup.

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getClassById, updateClass, deleteClass, assignFaculty } from '../../services/classService';
import Layout from '../../components/layout/Layout';
import Breadcrumb from '../../components/common/Breadcrumb';
import PageHeader from '../../components/common/PageHeader';
import FormField from '../../components/common/FormField';
import ConfirmModal from '../../components/common/ConfirmModal';
import { ArrowLeftIcon, BookIcon, EditIcon, TrashIcon } from '../../components/common/Icons';
import { cardClass, ghostBtn, inputClass, primaryBtn } from '../../components/common/ui';
import useAuth from '../../hooks/useAuth';
import { homeForRole, normalizeRoleName } from '../../utils/roleRoutes';

// One row of the details card (defined outside the component so it is not re-created on every render)
function Row({ label, value }) {
    return (
        <div className="flex justify-between gap-4 border-b border-slate-100 py-3.5 text-sm last:border-0">
            <span className="text-slate-500">{label}</span>
            <span className="text-right font-medium text-slate-800">{value || '-'}</span>
        </div>
    );
}

function ClassDetails() {
    const { id } = useParams(); // course id from the URL (/classes/:id)
    const navigate = useNavigate();
    const { user } = useAuth();
    const role = normalizeRoleName(user?.role);
    const home = homeForRole(role) || '/';
    const isFaculty = role === 'teacher'; // CHANGED: only the faculty can edit, assign or delete

    const [course, setCourse] = useState(null);
    const [form, setForm] = useState({});
    const [editing, setEditing] = useState(false);
    const [facultyId, setFacultyId] = useState('');
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState(null); // { type: 'success' | 'error', text }
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    // Fill the page and the edit form from one course record
    const showCourse = (data) => {
        setCourse(data);
        setForm({
            courseName: data.courseName,
            courseCode: data.courseCode,
            className: data.className,
            division: data.division || '',
            description: data.description || '',
        });
        setFacultyId(data.facultyId ?? '');
    };

    useEffect(() => {
        const loadCourse = async () => {
            try {
                showCourse(await getClassById(id));
            } catch (err) {
                setMessage({ type: 'error', text: err.response?.data?.message || 'Could not load the course.' });
            } finally {
                setLoading(false);
            }
        };
        loadCourse();
    }, [id]);

    const handleChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            const res = await updateClass(id, { ...form, division: form.division || null });
            showCourse(res?.data ?? res); // CHANGED: works with both shapes of the response
            setEditing(false);
            setMessage({ type: 'success', text: 'Course updated.' });
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Could not update the course.' });
        }
    };

    const handleAssign = async () => {
        try {
            const res = await assignFaculty(id, facultyId === '' ? null : Number(facultyId));
            showCourse(res?.data ?? res); // CHANGED: works with both shapes of the response
            setMessage({ type: 'success', text: 'Faculty assigned.' });
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Could not assign faculty.' });
        }
    };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await deleteClass(id);
            navigate('/classes');
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Could not delete the course.' });
            setConfirmOpen(false);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <Layout>
            <Breadcrumb
                trail={[
                    { label: 'Dashboard', onClick: () => navigate(home) },
                    { label: 'Courses', onClick: () => navigate('/classes') },
                ]}
                current="Details"
                onHome={() => navigate(home)}
                action={
                    <button type="button" onClick={() => navigate('/classes')} className={ghostBtn}>
                        <ArrowLeftIcon className="h-4 w-4" />
                        Back to Courses
                    </button>
                }
            />

            <PageHeader
                icon={<BookIcon className="h-8 w-8" />}
                title={course?.courseName || 'Course'}
                subtitle={course ? `Code ${course.courseCode}` : 'Course details'}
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

            {loading && <div className={`${cardClass} py-16 text-center text-sm text-slate-500`}>Loading...</div>}

            {!loading && course && (
                <div className="max-w-4xl space-y-6">
                    <div className={`${cardClass} p-6 sm:p-8`}>
                        {editing ? (
                            <form onSubmit={handleSave}>
                                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                    <FormField label="Course name" required>
                                        <input name="courseName" value={form.courseName} onChange={handleChange} required className={inputClass} />
                                    </FormField>
                                    <FormField label="Course code" required>
                                        <input name="courseCode" value={form.courseCode} onChange={handleChange} required className={inputClass} />
                                    </FormField>
                                    <FormField label="Class" required>
                                        <input name="className" value={form.className} onChange={handleChange} required className={inputClass} />
                                    </FormField>
                                    <FormField label="Division">
                                        <select name="division" value={form.division} onChange={handleChange} className={inputClass}>
                                            <option value="">All divisions</option>
                                            {['A', 'B', 'C', 'D'].map((d) => (
                                                <option key={d} value={d}>
                                                    {d}
                                                </option>
                                            ))}
                                        </select>
                                    </FormField>
                                    <div className="md:col-span-2">
                                        <FormField label="Description">
                                            <textarea name="description" value={form.description} onChange={handleChange} rows={3} className={inputClass} />
                                        </FormField>
                                    </div>
                                </div>
                                <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-6">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            showCourse(course); // throw away unsaved changes
                                            setEditing(false);
                                        }}
                                        className={ghostBtn}
                                    >
                                        Cancel
                                    </button>
                                    <button type="submit" className={primaryBtn}>
                                        Update Course
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <>
                                <Row label="Course name" value={course.courseName} />
                                <Row label="Course code" value={course.courseCode} />
                                <Row label="Class" value={course.className} />
                                <Row label="Division" value={course.division} />
                                <Row label="Faculty ID" value={course.facultyId} />
                                <Row label="Description" value={course.description} />

                                {/* CHANGED: the Edit and Delete buttons are only for the faculty */}
                                {isFaculty && (
                                    <div className="mt-6 flex flex-wrap justify-end gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setConfirmOpen(true)}
                                            className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
                                        >
                                            <TrashIcon className="h-4 w-4" />
                                            Delete
                                        </button>
                                        <button type="button" onClick={() => setEditing(true)} className={primaryBtn}>
                                            <EditIcon className="h-4 w-4" />
                                            Edit Course
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    {/* Faculty assignment (faculty only) */}
                    {isFaculty && (
                        <div className={`${cardClass} p-6 sm:p-8`}>
                            <h2 className="text-base font-bold text-slate-900">Assign faculty</h2>
                            <p className="mb-4 mt-1 text-sm text-slate-500">Enter the faculty (teacher) ID who teaches this course.</p>
                            <div className="flex flex-wrap gap-3">
                                <input
                                    type="number"
                                    value={facultyId}
                                    onChange={(e) => setFacultyId(e.target.value)}
                                    placeholder="Faculty ID"
                                    className={`${inputClass} max-w-xs`}
                                />
                                <button type="button" onClick={handleAssign} className={primaryBtn}>
                                    Assign
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            <ConfirmModal
                open={confirmOpen}
                title="Delete this course?"
                message="Its attendance and marks records will also be deleted. This cannot be undone."
                confirmLabel="Yes, delete"
                loading={deleting}
                onConfirm={handleDelete}
                onCancel={() => setConfirmOpen(false)}
            />
        </Layout>
    );
}

export default ClassDetails;