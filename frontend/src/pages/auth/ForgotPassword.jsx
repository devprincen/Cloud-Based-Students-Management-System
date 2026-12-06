// pages/auth/ForgetPassword.jsx
// Step 1 of password recovery: the user enters their email and we ask the backend to send a reset link.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import { AuthButton, AuthField, MailIcon, SendIcon } from '../../components/auth/AuthControls';
import { forgotPassword, getErrorMessage } from '../../services/authService';
import { errorBoxClass, successBoxClass } from '../../utils/formStyles';

function ForgetPassword() {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [sent, setSent] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!/^\S+@\S+\.\S+$/.test(email)) {
            setError('Please enter a valid email address.');
            return;
        }

        setSubmitting(true);
        try {
            await forgotPassword(email.trim());
            setSent(true);
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout
            title={<>Forgot <span className="text-blue-600">Password?</span></>}
            subtitle="Enter your email and we will send you a link to reset it."
            footer={
                <Link to="/login" className="font-semibold text-blue-600 hover:underline">Back to login</Link>
            }
        >
            {sent ? (
                <div className={successBoxClass}>
                    If an account exists for {email}, a password reset link has been sent. Please check your inbox.
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && <div className={errorBoxClass}>{error}</div>}
                    <AuthField
                        id="email"
                        type="email"
                        label="Email"
                        icon={<MailIcon />}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                    />
                    <AuthButton icon={<SendIcon />} loading={submitting}>
                        {submitting ? 'Sending...' : 'Send Reset Link'}
                    </AuthButton>
                </form>
            )}
        </AuthLayout>
    );
}

export default ForgetPassword;