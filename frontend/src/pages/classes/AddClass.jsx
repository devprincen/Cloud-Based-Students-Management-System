// pages/classes/AddClass.jsx
// Form to add a new course/subject (faculty only).
// CHANGED: it was admin only. The faculty manage the courses now, and the breadcrumb goes to the faculty dashboard.
//
// CHANGED (bugs fixed):
//   1) The import said "usenavigate" (small n), but the code calls useNavigate(). The page crashed on open.
//   2) inputClass had typos ("w- full" with a space and "focus:oytline-none"), so the inputs were not full width and had no focus style.
//      The shared inputClass from components/common/ui.js is used now.
//   3) The file was in a folder called "page/", it must be "pages/" like all the other pages.
// CHANGED (look): wrapped in the shared <Layout> with the shared components.

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createClass } from '../../services/classService';
import Layout from '../../components/layout/Layout';
import Breadcrumb from '../../components/common/Breadcrumb';
import PageHeader from '../../components/common/PageHeader';
import FormField from '../../components/common/FormField';
import { BookIcon } from '../../components/common/Icons';
import { cardClass, ghostBtn, inputClass, primaryBtn } from '../../components/common/ui';
import useAuth from '../../hooks/useAuth'; // CHANGED: new import
import { homeForRole } from '../../utils/roleRoutes'; // CHANGED: new import

const emptyForm = { courseName: '', courseCode: '', className: '', division: '', description: '' };

function AddClass() {
    const navigate = useNavigate(); // CHANGED (BUG 1): the import above is now spelled correctly
    const { user } = useAuth();
    const home = homeForRole(user?.role) || '/'; // CHANGED: was hard-coded to '/admin'
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    // One handler for every input: the field name decides which value changes
    const handleChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');
        try {
            await createClass(form);
            navigate('/classes'); // back to the list after saving
        } catch (err) {
            // The backend sends a clear message, e.g. when the course code already exists
            setError(err.response?.data?.message || 'Could not save the course.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <Layout>
            <Breadcrumb
                trail={[
                    { label: 'Dashboard', onClick: () => navigate(home) },
                    { label: 'Courses', onClick: () => navigate('/classes') },
                ]}
                current="Add Course"
                onHome={() => navigate(home)}
            />

            <PageHeader
                icon={<BookIcon className="h-8 w-8" />}
                title="Add Course"
                subtitle="Fill in the details to add a new subject."
            />

            {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
            )}

            <form onSubmit={handleSubmit} className={`${cardClass} max-w-4xl p-6 sm:p-8`}>
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <FormField label="Course name" required>
                        <input name="courseName" value={form.courseName} onChange={handleChange} required placeholder="e.g. Mathematics" className={inputClass} />
                    </FormField>
                    <FormField label="Course code" required>
                        <input name="courseCode" value={form.courseCode} onChange={handleChange} required placeholder="e.g. MATH101" className={inputClass} />
                    </FormField>
                    <FormField label="Class" required>
                        <input name="className" value={form.className} onChange={handleChange} required placeholder="e.g. 3rd" className={inputClass} />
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
                            <textarea name="description" value={form.description} onChange={handleChange} rows={3} placeholder="Short description (optional)" className={inputClass} />
                        </FormField>
                    </div>
                </div>

                <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-6">
                    <button type="button" onClick={() => setForm(emptyForm)} className={ghostBtn}>
                        Reset
                    </button>
                    <button type="submit" disabled={saving} className={primaryBtn}>
                        {saving ? 'Saving...' : 'Save Course'}
                    </button>
                </div>
            </form>
        </Layout>
    );
}

export default AddClass;