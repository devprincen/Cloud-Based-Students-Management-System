// src/pages/students/Students.jsx
// Main list page: stat cards + search/filter students table.
// CHANGED: only the LOOK changed (new cards, filters, table, empty state). The logic is exactly the same:
// same API calls, same filters, same deactivate flow, same toast messages.

import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Breadcrumb from "../../components/common/Breadcrumb";
import PageHeader from '../../components/common/PageHeader';
import Layout from '../../components/layout/Layout';
// CHANGED: new shared building blocks (icons, stat card, design tokens)
import StatCard from '../../components/common/StatCard';
import { BookIcon, CapIcon, PlusIcon, SearchIcon, UsersIcon } from '../../components/common/Icons';
import { avatarTone, cardClass, initialsOf, inputClass, primaryBtn } from '../../components/common/ui';
import { getAllStudents, deactivateStudent } from '../../services/studentService';
import { useToast } from '../../context/ToastContext';

const COURSES = ['BCA', 'BBA', 'BTech', 'B.Com', 'BA', 'B.Sc', 'MCA', 'MBA', 'Other'];
const DIVISIONS = ['A', 'B', 'C', 'D', 'E'];

function Students() {
    const navigate = useNavigate();

    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const showToast = useToast();

    const [search, setSearch] = useState('');
    const [course, setCourse] = useState('');
    const [division, setDivision] = useState('');

    const fetchStudents = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const filters = {};
            if (search) filters.search = search;
            if (course) filters.course = course;
            if (division) filters.division = division;

            const data = await getAllStudents(filters);
            setStudents(data);
        } catch (error) {
            setError('Students not loading, please check again!');
        } finally {
            setLoading(false);
        }
    }, [search, course, division]);

    useEffect(() => {
        const timer = setTimeout(fetchStudents, 400);
        return () => clearTimeout(timer);
    }, [fetchStudents]);

    const handleDeactivate = async (student) => {
        const ok = window.confirm(
            `${student.first_name} ${student.last_name || ''} ko deactivate karna hai?\n\nRecord delete nahi hoga, sirf inactive ho jayega.`
        );
        if (!ok) return;

        try {
            await deactivateStudent(student.id);
            showToast('success', `${student.first_name} deactivated successfully`);
            fetchStudents();
        } catch {
            showToast('error', 'student not deactivate, please try again');
        }
    };

    const clearFilters = () => {
        setSearch('');
        setCourse('');
        setDivision('');
    };

    const hasFilters = search || course || division;

    const courseCount = new Set(students.map((s) => s.course).filter(Boolean)).size;
    const divisionCount = new Set(students.map((s) => s.division).filter(Boolean)).size;

    return (
        <Layout>
            {/* CHANGED: breadcrumb "Dashboard" now goes to the admin dashboard, Add Student uses the shared blue button */}
            <Breadcrumb
                trail={[{ label: 'Dashboard', onClick: () => navigate('/admin') }]}
                current="Students"
                onHome={() => navigate('/admin')}
                action={
                    <button type="button" onClick={() => navigate('/students/add')} className={primaryBtn}>
                        <PlusIcon className="h-4 w-4" />
                        Add Student
                    </button>
                }
            />

            <PageHeader
                icon={<CapIcon className="h-8 w-8" />}
                title="Students"
                subtitle="View, search and manage all registered students."
            />

            {/* CHANGED: stat cards use the shared StatCard */}
            <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
                <StatCard label="Active Students" value={students.length} tone="blue" loading={loading}
                    icon={<UsersIcon className="h-6 w-6" />} />
                <StatCard label="Courses" value={courseCount} tone="emerald" loading={loading}
                    icon={<BookIcon className="h-6 w-6" />} />
                <StatCard label="Divisions" value={divisionCount} tone="violet" loading={loading}
                    icon={<CapIcon className="h-6 w-6" />} />
            </div>

            {/* table card */}
            <div className={`${cardClass} overflow-hidden`}>
                {/* search + filters */}
                <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-5">
                    <div className="relative min-w-[240px] flex-1">
                        <SearchIcon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by name or enrollment no."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className={`${inputClass} pl-11`}
                        />
                    </div>

                    <select value={course} onChange={(e) => setCourse(e.target.value)} className={`${inputClass} !w-auto`}>
                        <option value="">All Courses</option>
                        {COURSES.map((c) => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>

                    <select value={division} onChange={(e) => setDivision(e.target.value)} className={`${inputClass} !w-auto`}>
                        <option value="">All Divisions</option>
                        {DIVISIONS.map((d) => (
                            <option key={d} value={d}>Division {d}</option>
                        ))}
                    </select>

                    {hasFilters && (
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                        >
                            Clear
                        </button>
                    )}
                </div>

                {error && (
                    <div className="m-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
                )}

                {loading ? (
                    <div className="py-16 text-center text-sm text-slate-400">Loading Students....</div>
                ) : students.length === 0 ? (
                    <div className="py-16 text-center">
                        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                            <SearchIcon className="h-6 w-6" />
                        </div>
                        <p className="font-medium text-slate-700">No student found</p>
                        <p className="mt-1 text-sm text-slate-400">
                            {hasFilters ? 'Try changing the filters.' : 'Add your first student to get started.'}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    <th className="px-6 py-3.5">Student</th>
                                    <th className="px-6 py-3.5">Enrollment No.</th>
                                    <th className="px-6 py-3.5">Course</th>
                                    <th className="px-6 py-3.5">Class</th>
                                    <th className="px-6 py-3.5">Division</th>
                                    <th className="px-6 py-3.5">Status</th>
                                    <th className="px-6 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {students.map((s) => (
                                    <tr key={s.id} className="transition hover:bg-slate-50/70">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold ${avatarTone(s.id)}`}>
                                                    {initialsOf(s.first_name, s.last_name)}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-slate-900">
                                                        {s.first_name} {s.last_name}
                                                    </div>
                                                    {s.email && <div className="text-xs text-slate-400">{s.email}</div>}
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4 font-mono text-xs text-slate-600">{s.enrollment_no}</td>
                                        <td className="px-6 py-4">
                                            {s.course ? (
                                                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">{s.course}</span>
                                            ) : '-'}
                                        </td>
                                        <td className="px-6 py-4 text-slate-700">{s.class_name || '-'}</td>
                                        <td className="px-6 py-4 text-slate-700">{s.division || '-'}</td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                Active
                                            </span>
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => navigate(`/students/${s.id}`)}
                                                    className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                                                >
                                                    View
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => navigate(`/students/${s.id}/edit`)}
                                                    className="rounded-lg px-3 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeactivate(s)}
                                                    className="rounded-lg px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                                                >
                                                    Deactivate
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {!loading && students.length > 0 && (
                    <div className="border-t border-slate-100 px-6 py-3 text-xs text-slate-500">
                        Showing {students.length} student{students.length !== 1 && 's'}
                    </div>
                )}
            </div>
        </Layout>
    );
}

export default Students;