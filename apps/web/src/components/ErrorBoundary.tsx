'use client';

import { Component, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
    /** When this changes (e.g. the route), a caught error is cleared, so one
     *  broken page doesn't keep every other page behind the error screen. */
    resetKey?: unknown;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, info: React.ErrorInfo) {
        console.error('[ErrorBoundary]', error, info.componentStack);
    }

    componentDidUpdate(prevProps: Props) {
        if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
            this.setState({ hasError: false, error: null });
        }
    }

    handleRetry = () => {
        this.setState({ hasError: false, error: null });
    };

    render() {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }

            return (
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 'var(--space-3xl)',
                        textAlign: 'center',
                        gap: 'var(--space-md)',
                        minHeight: '300px',
                    }}
                >
                    <div
                        style={{
                            width: '64px',
                            height: '64px',
                            borderRadius: 'var(--radius-full)',
                            background: 'var(--color-danger-bg)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <AlertTriangle size={28} style={{ color: 'var(--color-error)' }} />
                    </div>
                    <h4 style={{ color: 'var(--color-text-primary)' }}>
                        Something went wrong
                    </h4>
                    <p style={{
                        color: 'var(--color-text-secondary)',
                        fontSize: '0.875rem',
                        maxWidth: '400px',
                        margin: 0,
                    }}>
                        This page could not be shown. Try again, or refresh the page.
                    </p>
                    <button
                        className="btn btn-primary"
                        onClick={this.handleRetry}
                        style={{ gap: 'var(--space-sm)' }}
                    >
                        <RefreshCw size={14} />
                        Try again
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}
