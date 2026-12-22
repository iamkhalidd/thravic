'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AuthShell } from '@/components/AuthShell';
import { auth } from '@/lib/api';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const result = await auth.forgotPassword(email);

            if (result.error) {
                setError(result.error);
                setLoading(false);
                return;
            }

            setSent(true);
        } catch {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (sent) {
        return (
            <AuthShell
                title="Check your email"
                lead={<>If an account exists for <strong>{email}</strong>, we&rsquo;ve sent a link to reset the password. It expires in 15 minutes.</>}
            >
                <p className="auth-lead">No email yet? Look in your spam folder, or try another address.</p>
                <button type="button" className="btn btn-lg btn-secondary" onClick={() => { setSent(false); setEmail(''); }}>
                    Try another email
                </button>
                <p className="auth-foot"><Link href="/login">Back to sign in</Link></p>
            </AuthShell>
        );
    }

    return (
        <AuthShell title="Reset your password" lead="Enter the email on your account and we’ll send you a link to set a new password.">
            {error && <p className="form-error" role="alert">{error}</p>}
            <form className="auth-form" onSubmit={handleSubmit}>
                <label className="field">
                    <span>Email</span>
                    <input
                        type="email"
                        className="input"
                        placeholder="you@example.com"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        autoFocus
                    />
                </label>
                <button type="submit" className="btn btn-lg btn-primary" disabled={loading}>
                    {loading ? 'Sending…' : 'Send reset link'}
                </button>
            </form>
            <p className="auth-foot"><Link href="/login">Back to sign in</Link></p>
        </AuthShell>
    );
}
