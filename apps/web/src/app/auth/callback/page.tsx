'use client';

import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthShell } from '@/components/AuthShell';

function CallbackHandler() {
    const router = useRouter();
    const searchParams = useSearchParams();

    useEffect(() => {
        const accessToken = searchParams.get('accessToken');
        const refreshToken = searchParams.get('refreshToken');
        const error = searchParams.get('error');

        if (error) {
            router.replace(`/login?error=${error}`);
            return;
        }

        if (accessToken && refreshToken) {
            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('refreshToken', refreshToken);
            router.replace('/dashboard');
        } else {
            router.replace('/login?error=missing_tokens');
        }
    }, [searchParams, router]);

    return <Waiting />;
}

function Waiting() {
    return (
        <AuthShell>
            <div className="loading" role="status">
                <div className="spinner" />
                Signing you in…
            </div>
        </AuthShell>
    );
}

export default function AuthCallbackPage() {
    return (
        <Suspense fallback={<Waiting />}>
            <CallbackHandler />
        </Suspense>
    );
}
