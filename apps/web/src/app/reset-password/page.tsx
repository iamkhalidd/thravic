'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { AuthShell } from '@/components/AuthShell';
import { useRouter, useSearchParams } from 'next/navigation';
import { auth } from '@/lib/api';

function ResetPasswordForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (password.length < 8) {
            setError('Password must be at least 8 characters long.');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        if (!token) {
            setError('Invalid or missing reset token. Please request a new reset link.');
            return;
        }

        setLoading(true);

        try {
            const result = await auth.resetPassword(token, password);

            if (result.error) {
                setError(result.error);
                setLoading(false);
                return;
            }

            setSuccess(true);
            setTimeout(() => router.push('/login'), 3000);
        } catch {
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <AuthShell title="Your password is updated" lead="Taking you to sign in.">
                <Link href="/login" className="btn btn-lg btn-primary">Sign in now</Link>
            </AuthShell>
        );
    }

    if (!token) {
        return (
            <AuthShell title="This link doesn’t work" lead="It may have expired or been used already. Ask for a new one to reset your password.">
                <Link href="/forgot-password" className="btn btn-lg btn-primary">Get a new link</Link>
            </AuthShell>
        );
    }

    return (
        <AuthShell title="Set a new password" lead="Use at least 8 characters.">
            {error && <p className="form-error" role="alert">{error}</p>}
            <form className="auth-form" onSubmit={handleSubmit}>
                <label className="field">
                    <span>New password</span>
                    <input
                        type="password"
                        className="input"
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength={8}
                        autoFocus
                    />
                </label>
                <label className="field">
                    <span>Repeat the new password</span>
                    <input
                        type="password"
                        className="input"
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        minLength={8}
                    />
                </label>
                <button type="submit" className="btn btn-lg btn-primary" disabled={loading}>
                    {loading ? 'Saving…' : 'Save new password'}
                </button>
            </form>
        </AuthShell>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={<AuthShell lead="Loading…">{null}</AuthShell>}>
            <ResetPasswordForm />
        </Suspense>
    );
}
