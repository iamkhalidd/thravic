'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/api';
import { AuthShell, OAuthButtons } from '@/components/AuthShell';

// Codes the API's OAuth callbacks put in `/login?error=...`.
const OAUTH_ERRORS: Record<string, string> = {
    account_suspended: 'This account is suspended. Contact support to restore access.',
    no_email: 'Your provider did not share an email address, so we could not sign you in.',
    account_creation_failed: 'We could not create your account. Please try again.',
    missing_code: 'Sign-in was cancelled or did not complete. Please try again.',
    missing_tokens: 'Sign-in did not complete. Please try again.',
    oauth_failed: 'The sign-in provider rejected the request. Please try again.',
    oauth_error: 'Something went wrong signing you in. Please try again.',
};

export default function LoginPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Read on mount rather than with useSearchParams, which would need a Suspense
    // boundary around the whole page.
    useEffect(() => {
        const code = new URLSearchParams(window.location.search).get('error');
        if (code) setError(OAUTH_ERRORS[code] ?? OAUTH_ERRORS.oauth_error);
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const result = await auth.login(formData.email, formData.password);

        if (result.error) {
            setError(result.error);
            setLoading(false);
            return;
        }

        router.push('/dashboard');
    };

    return (
        <AuthShell
            title="Welcome back"
            lead="Sign in to open your dashboard."
            aside={{
                heading: 'See what your visitors did today.',
                text: 'Your replays, heatmaps and traffic sources are where you left them.',
            }}
        >
            <OAuthButtons />
            {error && <p className="form-error" role="alert">{error}</p>}
            <form className="auth-form" onSubmit={handleSubmit}>
                <label className="field">
                    <span>Email</span>
                    <input
                        type="email"
                        className="input"
                        placeholder="you@example.com"
                        autoComplete="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                    />
                </label>
                <div className="field">
                    <div className="field-row">
                        <label htmlFor="password">Password</label>
                        <Link href="/forgot-password">Forgot password?</Link>
                    </div>
                    <input
                        id="password"
                        type="password"
                        className="input"
                        autoComplete="current-password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        required
                    />
                </div>
                <button type="submit" className="btn btn-lg btn-primary" disabled={loading}>
                    {loading ? 'Signing in…' : 'Sign in'}
                </button>
            </form>
            <p className="auth-foot">New to Thravic? <Link href="/register">Create an account</Link></p>
        </AuthShell>
    );
}
