import type { Metadata } from 'next';
import Link from 'next/link';
import { TextPage } from '@/components/TextPage';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
    return (
        <TextPage title="We couldn’t find that page" lead="The link may be old, or the address may have a typo. These should get you back on track.">
            <div className="button-row">
                <Link href="/" className="btn btn-lg btn-primary">Go to the home page</Link>
                <Link href="/docs" className="btn btn-lg btn-outline">Read the docs</Link>
            </div>
        </TextPage>
    );
}
