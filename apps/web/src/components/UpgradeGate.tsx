'use client';

import React from 'react';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import { PlanFeature, PlanName } from '../hooks/useSubscription';

interface UpgradeGateProps {
    feature: PlanFeature;
    /** Which plan unlocks this feature (shown in the CTA) */
    requiredPlan: PlanName;
    /** Custom message to show instead of the default */
    message?: string;
    /** Render children even when locked (blur-overlay mode) */
    blurChildren?: boolean;
    children?: React.ReactNode;
}

const PLAN_LABELS: Record<PlanName, string> = {
    free: 'Hobby',
    pro: 'Pro',
    agency: 'Agency',
};

/**
 * Wraps any component with a plan-gate overlay.
 *
 * @example
 * <UpgradeGate feature="funnels" requiredPlan="pro">
 *   <FunnelBuilder />
 * </UpgradeGate>
 */
export function UpgradeGate({ feature, requiredPlan, message, blurChildren, children }: UpgradeGateProps) {
    const planLabel = PLAN_LABELS[requiredPlan];

    return (
        <div style={{ position: 'relative' }}>
            {/* Optionally render a blurred preview of the locked content */}
            {blurChildren && children && (
                <div style={{ filter: 'blur(4px)', pointerEvents: 'none', userSelect: 'none', opacity: 0.4 }}>
                    {children}
                </div>
            )}

            {/* Overlay */}
            <div
                style={{
                    position: blurChildren ? 'absolute' : 'relative',
                    inset: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '12px',
                    padding: '32px',
                    textAlign: 'center',
                    background: 'var(--color-bg-card)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--color-border)',
                }}
            >
                <Lock size={24} aria-hidden="true" style={{ color: 'var(--brand-text)' }} />
                <p style={{ margin: 0, fontWeight: 600, color: 'var(--color-text-primary)', fontSize: '1rem' }}>
                    {message ?? `This feature requires the ${planLabel} plan`}
                </p>
                <p style={{ margin: 0, color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>
                    Upgrade to unlock <strong>{feature}</strong> and more.
                </p>
                <Link
                    href="/dashboard/settings?tab=subscription"
                    className="btn btn-primary"
                    style={{ marginTop: '4px' }}
                >
                    Upgrade to {planLabel}
                </Link>
            </div>
        </div>
    );
}
