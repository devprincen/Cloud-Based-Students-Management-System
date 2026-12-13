// components/attendance/AttendanceForm.jsx
// Filter bar of the attendance page: choose a course and a date, then load the student list.
// CHANGED: only the look changed (shared card / input / button styles). The props and logic are the same.

import FormField from '../common/FormField';
import { CalendarIcon } from '../common/Icons';
import { cardClass, inputClass, primaryBtn } from '../common/ui';

function AttendanceForm({ courses, courseId, date, onCourseChange, onDateChange, onLoad, loading }) {
    return (
        <div className={`${cardClass} p-5`}>
            <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-3">
                {/* Course dropdown, filled from the courses API */}
                <FormField label="Course / Subject">
                    <select value={courseId} onChange={(e) => onCourseChange(e.target.value)} className={inputClass}>
                        <option value="">Select a course</option>
                        {courses.map((course) => (
                            <option key={course.id} value={course.id}>
                                {course.courseName} ({course.courseCode})
                            </option>
                        ))}
                    </select>
                </FormField>

                {/* Date picker */}
                <FormField label="Date" icon={CalendarIcon}>
                    <input
                        type="date"
                        value={date}
                        onChange={(e) => onDateChange(e.target.value)}
                        className={`${inputClass} pl-11`}
                    />
                </FormField>

                {/* Load button is disabled until both fields are filled */}
                <button
                    type="button"
                    onClick={onLoad}
                    disabled={!courseId || !date || loading}
                    className={primaryBtn}
                >
                    {loading ? 'Loading...' : 'Load Students'}
                </button>
            </div>
        </div>
    );
}

export default AttendanceForm;