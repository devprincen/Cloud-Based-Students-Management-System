// src/pages/auth/Register.jsx
// One-time registration for students, faculty and admins.
// The admin must add the person first (Add Student / Add Faculty). Then the person registers here
// with the SAME email that the admin entered, and chooses a password.

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import {
    AuthButton,
    AuthField,
    AuthSelect,
    LockIcon,
    MailIcon,
    UserIcon,
    UserPlusIcon,
    UsersIcon,
} from '../../components/auth/AuthControls';
import useAuth from '../../hooks/useAuth';
import { getErrorMessage } from '../../services/authService';
import { ROLES } from '../../utils/roles';
import { errorBoxClass } from '../../utils/formStyles';

function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();

    // CHANGED: "role" is back in the form state (it was removed earlier). It starts as Student.
    const [form, setForm] = useState({
        name: '',
        email: '',
        role: ROLES.STUDENT,
        password: '',
        confirmPassword: '',
    });
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    // Returns an error text, or '' when everything is fine
    const validate = () => {
        if (!form.name.trim()) return 'Please enter your full name.';
        if (!/^\S+@\S+\.\S+$/.test(form.email)) return 'Please enter a valid email address.';
        if (form.password.length < 8) return 'Password must be at least 8 characters.';
        if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
            return 'Password must contain at least one letter and one number.';
        }
        if (form.password !== form.confirmPassword) return 'Passwords do not match.';
        return '';
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const problem = validate();
        if (problem) {
            setError(problem);
            return;
        }

        setError('');
        setSubmitting(true);
        try {
            await register({
                name: form.name.trim(),
                email: form.email.trim(),
                password: form.password,
                role: form.role, // CHANGED: the selected role is sent again so the backend checks the right table
            });
            navigate('/login', { replace: true, state: { message: 'Account created. Please log in.' } });
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout
            title={<>Create Your <span className="text-blue-600">Account</span></>}
            // CHANGED: subtitle explains the one-time registration rule
            subtitle="Register once using the same email the admin added for you."
            footer={
                <>
                    Already have an account?{' '}
                    <Link to="/login" className="font-semibold text-blue-600 hover:underline">Sign in</Link>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                {error && <div className={errorBoxClass}>{error}</div>}

                <AuthField id="name" name="name" label="Full name" icon={<UserIcon />} value={form.name} onChange={handleChange} placeholder="Enter your name" />
                <AuthField id="email" name="email" type="email" label="Email" icon={<MailIcon />} value={form.email} onChange={handleChange} placeholder="Enter your email address" />

                {/* CHANGED: dropdown now has 3 options: Student, Faculty / Teacher and Admin */}
                <AuthSelect id="role" name="role" label="I am a" icon={<UsersIcon />} value={form.role} onChange={handleChange}>
                    <option value={ROLES.STUDENT}>I am a Student</option>
                    <option value={ROLES.FACULTY}>I am a Faculty / Teacher</option>
                    <option value={ROLES.ADMIN}>I am an Admin</option>
                </AuthSelect>

                <AuthField id="password" name="password" type="password" label="Password" icon={<LockIcon />} autoComplete="new-password" value={form.password} onChange={handleChange} placeholder="Password (min. 8 characters)" />
                <AuthField id="confirmPassword" name="confirmPassword" type="password" label="Confirm password" icon={<LockIcon />} autoComplete="new-password" value={form.confirmPassword} onChange={handleChange} placeholder="Confirm password" />

                <AuthButton icon={<UserPlusIcon />} loading={submitting}>
                    {submitting ? 'Creating account...' : 'Sign Up'}
                </AuthButton>
            </form>
        </AuthLayout>
    );
}

export default Register;