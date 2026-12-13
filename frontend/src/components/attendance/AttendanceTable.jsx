// components/attendance/AttendanceTable.jsx
// Table of students with Present / Absent / Late buttons in each row.
// CHANGED: only the look changed (avatar colours, nicer buttons). The props and logic are the same.

import { avatarTone, initialsOf } from '../common/ui';

const OPTIONS = [
    { value: 'present', label: 'Present', active: 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/25' },
    { value: 'absent', label: 'Absent', active: 'bg-red-600 border-red-600 text-white shadow-md shadow-red-600/25' },
    { value: 'late', label: 'Late', active: 'bg-amber-500 border-amber-500 text-white shadow-md shadow-amber-500/25' },
];

function AttendanceTable({ students, statuses, onStatusChange }) {
    if (students.length === 0) {
        return <div className="p-10 text-center text-sm text-slate-500">No students found.</div>;
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                        <th className="px-6 py-3.5 font-semibold">Student</th>
                        <th className="px-6 py-3.5 font-semibold">Enrollment No.</th>
                        <th className="px-6 py-3.5 font-semibold">Class</th>
                        <th className="px-6 py-3.5 font-semibold">Status</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {students.map((student) => (
                        <tr key={student.id} className="transition hover:bg-blue-50/40">
                            <td className="px-6 py-3.5">
                                <div className="flex items-center gap-3">
                                    <div className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold ${avatarTone(student.id)}`}>
                                        {initialsOf(student.first_name, student.last_name)}
                                    </div>
                                    <span className="font-semibold text-slate-800">
                                        {student.first_name} {student.last_name}
                                    </span>
                                </div>
                            </td>
                            <td className="px-6 py-3.5 font-mono text-xs text-slate-600">{student.enrollment_no}</td>
                            <td className="px-6 py-3.5 text-slate-600">
                                {student.class_name} {student.division}
                            </td>
                            <td className="px-6 py-3.5">
                                <div className="flex gap-2">
                                    {OPTIONS.map((option) => {
                                        const selected = statuses[student.id] === option.value;
                                        return (
                                            <button
                                                key={option.value}
                                                type="button"
                                                onClick={() => onStatusChange(student.id, option.value)}
                                                className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition ${selected
                                                    ? option.active
                                                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                                                    }`}
                                            >
                                                {option.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default AttendanceTable;