// pages/auth/ResetPassword.jsx
// Step 2 of password recovery. The emailed link should look like: /reset-password?token=XXXX

import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import { AuthButton, AuthField, LockIcon } from '../../components/auth/AuthControls';
import { getErrorMessage, resetPassword } from '../../services/authService';
import { errorBoxClass } from '../../utils/formStyles';

function ResetPassword() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const token = searchParams.get('token');

    const [form, setForm] = useState({ password: '', confirmPassword: '' });
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (form.password.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }
        if (form.password !== form.confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setError('');
        setSubmitting(true);
        try {
            await resetPassword({ token, password: form.password });
            navigate('/login', { replace: true, state: { message: 'Password reset successfully. Please log in.' } });
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout
            title={<>Set New <span className="text-blue-600">Password</span></>}
            subtitle="Choose a strong password you have not used before."
            footer={
                <Link to="/login" className="font-semibold text-blue-600 hover:underline">Back to login</Link>
            }
        >
            {!token ? (
                <div className={errorBoxClass}>
                    This reset link is invalid or incomplete. Please request a new one from the forgot password page.
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && <div className={errorBoxClass}>{error}</div>}
                    <AuthField id="password" name="password" type="password" label="New password" icon={<LockIcon />} autoComplete="new-password" value={form.password} onChange={handleChange} placeholder="New password (min. 6 characters)" />
                    <AuthField id="confirmPassword" name="confirmPassword" type="password" label="Confirm new password" icon={<LockIcon />} autoComplete="new-password" value={form.confirmPassword} onChange={handleChange} placeholder="Confirm new password" />
                    <AuthButton icon={<LockIcon />} loading={submitting}>
                        {submitting ? 'Saving...' : 'Reset Password'}
                    </AuthButton>
                </form>
            )}
        </AuthLayout>
    );
}

export default ResetPassword;