import type { ReactNode } from 'react';
import Link from 'next/link';
import { ThemedLogo } from '@/components/ThemedLogo';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

/** Frame for the sign in pages: a blue panel beside the form when `aside` is given, else the form alone. */
export function AuthShell({ title, lead, aside, children }: {
    title?: ReactNode;
    lead?: ReactNode;
    aside?: { heading: string; text: string; note?: string };
    children: ReactNode;
}) {
    return (
        <div className={`auth${aside ? ' auth-split' : ''}`}>
            {aside && (
                <aside className="auth-aside">
                    <Link href="/" aria-label="Thravic home"><ThemedLogo height={32} onBlue /></Link>
                    <div>
                        <p className="auth-aside-heading">{aside.heading}</p>
                        <p>{aside.text}</p>
                    </div>
                    <p className="auth-aside-note">{aside.note}</p>
                </aside>
            )}
            <main className="auth-main">
                <div className="auth-box">
                    <Link href="/" className="auth-logo" aria-label="Thravic home"><ThemedLogo height={32} /></Link>
                    {title && <h1>{title}</h1>}
                    {lead && <p className="auth-lead">{lead}</p>}
                    {children}
                </div>
            </main>
        </div>
    );
}

/** Google and GitHub, then the divider above the email form. */
export function OAuthButtons() {
    return (
        <>
            <div className="auth-oauth">
                <button type="button" className="btn btn-secondary" onClick={() => { window.location.href = `${API_URL}/api/auth/google`; }}>
                    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    Continue with Google
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => { window.location.href = `${API_URL}/api/auth/github`; }}>
                    <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                    </svg>
                    Continue with GitHub
                </button>
            </div>
            <p className="auth-or">or use your email</p>
        </>
    );
}
