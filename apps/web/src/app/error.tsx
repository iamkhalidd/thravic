'use client';

// Shown when a page crashes. The crash is reported so it can be fixed without
// waiting for someone to tell us.

import { useEffect } from 'react';
import { reportError } from '@/lib/reportError';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
    useEffect(() => { reportError(error); }, [error]);

    return (
        <div className="error-page">
            <h1>Something went wrong on this page</h1>
            <p>It has been reported. Try again, and if it keeps happening, reload the page.</p>
            <button type="button" className="btn btn-primary" onClick={reset}>Try again</button>
        </div>
    );
}
