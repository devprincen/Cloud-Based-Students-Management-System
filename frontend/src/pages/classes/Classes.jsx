// pages/classes/Classes.jsx
// List of all courses/subjects with search, class filter, view and delete.
//
// CHANGED (role aware): the FACULTY manage the courses (Add Course and Delete). A student can only see the list.
//   The admin does not manage courses and cannot open this page (this follows ACCESS.manageCourses in utils/roles.js).
// CHANGED (look): wrapped in the shared <Layout>; delete now uses the ConfirmModal popup instead of window.confirm.

import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAllClasses, deleteClass } from '../../services/classService';
import Layout from '../../components/layout/Layout';
import Breadcrumb from '../../components/common/Breadcrumb';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import ConfirmModal from '../../components/common/ConfirmModal';
import { BookIcon, CapIcon, PlusIcon, SearchIcon } from '../../components/common/Icons';
import { cardClass, inputClass, primaryBtn } from '../../components/common/ui';
import useAuth from '../../hooks/useAuth';
import { homeForRole, normalizeRoleName } from '../../utils/roleRoutes';

function Classes() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const role = normalizeRoleName(user?.role);
    const home = homeForRole(role) || '/';
    const isFaculty = role === 'teacher'; // CHANGED: only the faculty manage courses

    const [courses, setCourses] = useState([]);
    const [search, setSearch] = useState('');
    const [classFilter, setClassFilter] = useState('');
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState(null); // { type: 'success' | 'error', text }
    const [toDelete, setToDelete] = useState(null); // CHANGED: the course waiting for the delete confirmation
    const [deleting, setDeleting] = useState(false);

    // Load all courses when the page opens
    useEffect(() => {
        const loadCourses = async () => {
            try {
                setCourses(await getAllClasses());
            } catch (err) {
                setMessage({ type: 'error', text: 'Could not load courses. Is the backend running?' });
            } finally {
                setLoading(false);
            }
        };
        loadCourses();
    }, []);

    // Deleting a course also removes its attendance and marks (database cascade), so the popup asks first
    const confirmDelete = async () => {
        if (!toDelete) return;
        setDeleting(true);
        try {
            await deleteClass(toDelete.id);
            setCourses((prev) => prev.filter((c) => c.id !== toDelete.id));
            setMessage({ type: 'success', text: 'Course deleted.' });
        } catch (err) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Could not delete the course.' });
        } finally {
            setDeleting(false);
            setToDelete(null);
        }
    };

    // Unique class names for the filter dropdown
    const classNames = useMemo(() => [...new Set(courses.map((c) => c.className))], [courses]);

    const visibleCourses = useMemo(() => {
        const q = search.trim().toLowerCase();
        return courses.filter((c) => {
            const matchesSearch = !q || `${c.courseName} ${c.courseCode}`.toLowerCase().includes(q);
            const matchesClass = !classFilter || c.className === classFilter;
            return matchesSearch && matchesClass;
        });
    }, [courses, search, classFilter]);

    return (
        <Layout>
            <Breadcrumb
                trail={[{ label: 'Dashboard', onClick: () => navigate(home) }]}
                current="Courses"
                onHome={() => navigate(home)}
                action={
                    isFaculty && (
                        <button type="button" onClick={() => navigate('/classes/add')} className={`${primaryBtn} shine-hover`}>
                            <PlusIcon className="h-4 w-4" />
                            Add Course
                        </button>
                    )
                }
            />

            <PageHeader
                icon={<BookIcon className="h-8 w-8" />}
                title="Courses"
                subtitle="View and manage all subjects."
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

            {/* Summary boxes */}
            <div className="stagger mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <StatCard label="Total courses" value={courses.length} tone="blue" loading={loading} icon={<BookIcon className="h-6 w-6" />} />
                <StatCard label="Classes" value={classNames.length} tone="violet" loading={loading} icon={<CapIcon className="h-6 w-6" />} />
            </div>

            <div className={`${cardClass} overflow-hidden`}>
                {/* Search and class filter */}
                <div className="flex flex-wrap gap-3 border-b border-slate-100 p-5">
                    <div className="relative min-w-[220px] flex-1">
                        <SearchIcon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by course name or code"
                            className={`${inputClass} pl-11`}
                        />
                    </div>
                    <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className={`${inputClass} !w-auto`}>
                        <option value="">All Classes</option>
                        {classNames.map((name) => (
                            <option key={name} value={name}>
                                {name}
                            </option>
                        ))}
                    </select>
                </div>

                {loading ? (
                    <div className="p-10 text-center text-sm text-slate-500">Loading...</div>
                ) : visibleCourses.length === 0 ? (
                    <div className="p-10 text-center text-sm text-slate-500">No courses found.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500">
                                <tr>
                                    <th className="px-6 py-3.5 font-semibold">Course</th>
                                    <th className="px-6 py-3.5 font-semibold">Code</th>
                                    <th className="px-6 py-3.5 font-semibold">Class</th>
                                    <th className="px-6 py-3.5 font-semibold">Division</th>
                                    <th className="px-6 py-3.5 font-semibold">Faculty ID</th>
                                    <th className="px-6 py-3.5 text-right font-semibold">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {visibleCourses.map((course) => (
                                    <tr key={course.id} className="transition hover:bg-blue-50/40">
                                        <td className="px-6 py-4 font-semibold text-slate-800">{course.courseName}</td>
                                        <td className="px-6 py-4">
                                            <span className="rounded-lg bg-blue-50 px-2.5 py-1 font-mono text-xs font-medium text-blue-700">
                                                {course.courseCode}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600">{course.className}</td>
                                        <td className="px-6 py-4 text-slate-600">{course.division || '-'}</td>
                                        <td className="px-6 py-4 text-slate-600">{course.facultyId || '-'}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-end gap-1 text-xs font-semibold">
                                                <Link to={`/classes/${course.id}`} className="rounded-lg px-3 py-1.5 text-blue-600 transition hover:bg-blue-50">
                                                    View
                                                </Link>
                                                {/* CHANGED: Delete is only for the faculty */}
                                                {isFaculty && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setToDelete(course)}
                                                        className="rounded-lg px-3 py-1.5 text-red-600 transition hover:bg-red-50"
                                                    >
                                                        Delete
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <ConfirmModal
                open={Boolean(toDelete)}
                title="Delete this course?"
                message={
                    toDelete
                        ? `"${toDelete.courseName}" will be deleted. Its attendance and marks records will also be deleted. This cannot be undone.`
                        : ''
                }
                confirmLabel="Yes, delete"
                loading={deleting}
                onConfirm={confirmDelete}
                onCancel={() => setToDelete(null)}
            />
        </Layout>
    );
}

export default Classes;