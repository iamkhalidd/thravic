'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShieldAlert, X } from 'lucide-react';

const ADMIN_PANEL_URL = process.env.NEXT_PUBLIC_ADMIN_URL ?? 'http://localhost:3002';

function ImpersonationBannerInner() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [impersonating, setImpersonating] = useState<string | null>(null);

    useEffect(() => {
        // 1. Check for token in URL (fresh impersonation)
        const tokenFromUrl = searchParams.get('impersonate_token');
        const emailFromUrl = searchParams.get('impersonate_email');

        if (tokenFromUrl) {
            // Store as active auth token for this session
            sessionStorage.setItem('token', tokenFromUrl);
            localStorage.removeItem('token'); // ensure normal token isn't used
            sessionStorage.setItem('impersonating_email', emailFromUrl ?? 'unknown');

            // Clean up the URL without triggering a navigation
            const cleanUrl = window.location.pathname;
            window.history.replaceState(null, '', cleanUrl);

            setImpersonating(emailFromUrl ?? 'unknown');
            return;
        }

        // 2. Check if we are already in an impersonation session
        const existingEmail = sessionStorage.getItem('impersonating_email');
        if (existingEmail) {
            setImpersonating(existingEmail);
        }
    }, [searchParams]);

    const handleExit = () => {
        // Clear impersonation session
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('impersonating_email');
        // Redirect back to admin panel
        window.location.href = `${ADMIN_PANEL_URL}/users`;
    };

    if (!impersonating) return null;

    return (
        <div
            role="alert"
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '8px 32px',
                background: 'var(--color-danger-bg)',
                borderBottom: '1px solid var(--color-danger)',
                color: 'var(--color-danger)',
                fontSize: '0.875rem',
                zIndex: 70,
                position: 'relative',
            }}
        >
            <ShieldAlert size={16} style={{ flexShrink: 0 }} />
            <span style={{ flex: 1 }}>
                <strong>Admin session.</strong> Viewing as <strong>{impersonating}</strong>. Actions performed here affect this user&apos;s account.
            </span>
            <button
                onClick={handleExit}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 12px',
                    background: 'transparent',
                    border: '1px solid var(--color-danger)',
                    borderRadius: 'var(--radius-md)',
                    color: 'var(--color-danger)',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                }}
            >
                <X size={14} /> Exit session
            </button>
        </div>
    );
}

export function ImpersonationBanner() {
    return (
        <Suspense fallback={null}>
            <ImpersonationBannerInner />
        </Suspense>
    );
}
