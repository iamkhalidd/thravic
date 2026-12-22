import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TextPage } from '@/components/TextPage';
import { pageMetadata } from '@/lib/site';
import { INSTALL_PLATFORMS, getPlatformInstructions, type InstallPlatform } from '@/lib/installGuides';
import { EXAMPLE_SCRIPT } from '../docsStyles';

// The same steps the dashboard's install panel shows, as public pages.

const VERIFY_STEP = 'In your Thravic dashboard, open the site and click Verify Installation.';

function find(id: string) {
    return INSTALL_PLATFORMS.find(p => p.id === id);
}

export const dynamicParams = false;

export function generateStaticParams() {
    return INSTALL_PLATFORMS.map(p => ({ platform: p.id }));
}

export function generateMetadata({ params }: { params: { platform: string } }): Metadata {
    const platform = find(params.platform);
    if (!platform) return {};
    return pageMetadata(
        `/docs/${platform.id}`,
        platform.title,
        `${platform.summary} Add Thravic session replays, heatmaps and funnels to your ${['ai', 'html', 'gtm'].includes(platform.id) ? '' : `${platform.label} `}site in a few minutes.`,
    );
}

export default function InstallGuidePage({ params }: { params: { platform: string } }) {
    const platform = find(params.platform);
    if (!platform) notFound();
    const { snippet, steps, download, note } = getPlatformInstructions(platform.id as InstallPlatform, EXAMPLE_SCRIPT, VERIFY_STEP);
    const others = INSTALL_PLATFORMS.filter(p => p.id !== platform.id);

    return (
        <TextPage title={<>{platform.title}</>} lead={<>{platform.summary} The script is about 6 KB gzipped and loads asynchronously, so it won&apos;t hold up your pages.</>}>
            <div className="prose">
                <p><Link href="/docs">All install guides</Link></p>

                <h2>1. Get your tracking ID</h2>
                <p>
                    <Link href="/register">Create a free account</Link>, then add your site in the dashboard.
                    It shows {platform.id === 'ai' ? 'the prompt below' : platform.id === 'wordpress' ? 'your tracking ID' : 'the snippet below'} with
                    your own tracking ID filled in; the ID here is only an example.
                </p>

                <h2>2. {platform.id === 'ai' ? 'The prompt' : platform.id === 'wordpress' ? 'The plugin and your tracking ID' : 'The snippet'}</h2>
                {download && (
                    <p>
                        <a href={download.href}>{download.label}</a> (thravic.zip). Coming soon to the WordPress.org plugin directory.
                    </p>
                )}
                <pre><code>{snippet}</code></pre>

                <h2>3. Add it</h2>
                {note && <p><strong>Before you start:</strong> {note}</p>}
                <ol>
                    {steps.map(step => <li key={step}>{step}</li>)}
                </ol>
                <p>
                    Data appears within a few minutes of your first visitor. Form inputs are masked in the browser before anything is sent.
                </p>

                <h2>Other platforms</h2>
                <p>
                    {others.map((p, i) => (
                        <span key={p.id}>
                            {i > 0 && ' · '}
                            <Link href={`/docs/${p.id}`}>{p.label}</Link>
                        </span>
                    ))}
                    {' · '}<Link href="/docs/react-native">React Native and Expo</Link>
                </p>
            </div>
        </TextPage>
    );
}
