import type { ReactNode } from 'react';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';

/** Public pages made mostly of text: docs, legal pages, about, contact, compare. */
export function TextPage({ title, lead, wide = false, children }: {
    title: ReactNode; lead?: ReactNode; wide?: boolean; children: ReactNode;
}) {
    return (
        <>
            <SiteHeader />
            <main id="main" className={`text-page${wide ? ' is-wide' : ''}`}>
                <header className="text-page-head">
                    <h1>{title}</h1>
                    {lead && <p>{lead}</p>}
                </header>
                {children}
            </main>
            <SiteFooter />
        </>
    );
}
