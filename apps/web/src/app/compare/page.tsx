import type { Metadata } from 'next';
import Link from 'next/link';
import { TextPage } from '@/components/TextPage';
import { pageMetadata } from '@/lib/site';
import CompareTable from '../landing/CompareTable';

export const metadata: Metadata = pageMetadata(
    '/compare',
    'Thravic vs Microsoft Clarity, Hotjar and Google Analytics',
    'How Thravic compares with Microsoft Clarity, Hotjar and Google Analytics 4 on session replays, heatmaps, funnels, cookies and price.',
);

export default function ComparePage() {
    return (
        <TextPage wide title="Thravic, Clarity, Hotjar and Google Analytics"
            lead="Clarity, Hotjar and Google Analytics each cover part of the picture. Thravic puts it in one place, priced for you.">
            <CompareTable />
            <div className="prose text-page-narrow">
                <h2>Why teams pick Thravic</h2>
                <ul>
                        <li>
                            <strong>Instead of Microsoft Clarity:</strong> Clarity is free, but it sets cookies, so in many
                            places it needs a consent banner before it records anything. Thravic sets no cookies, masks every
                            form input, and adds traffic sources, UTM campaigns and Core Web Vitals in the same dashboard.
                        </li>
                        <li>
                            <strong>Instead of Google Analytics 4:</strong> GA4 tells you where visitors came from, but not
                            what they did on the page. It has no replays and no heatmaps, so you need a second tool. Thravic
                            shows both in one place.
                        </li>
                        <li>
                            <strong>Instead of Hotjar:</strong> Hotjar is priced in US dollars and needs a card that works
                            abroad. Thravic is priced in naira through Paystack, and paid plans never renew on their own.
                        </li>
                        <li>
                            <strong>Only Thravic:</strong> a daily AI summary of what changed, with suggested fixes, and your
                            React Native and Expo apps in the same dashboard as your website.
                        </li>
                    </ul>
            </div>
            <div className="button-row">
                <Link href="/register" className="btn btn-lg btn-primary">Start free</Link>
                <Link href="/demo" className="btn btn-lg btn-outline">Open the live demo</Link>
            </div>
        </TextPage>
    );
}
