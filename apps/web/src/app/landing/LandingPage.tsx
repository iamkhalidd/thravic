'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    ArrowRight, Bot, Bug, Check, Code, Download, EyeOff, Feather, FlaskConical,
    Gauge, Globe, ClipboardList, Megaphone, MonitorSmartphone, Route, Smartphone, UserCheck,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { payments } from '@/lib/api';
import { toTiers, type Tier } from '@/lib/landingPlans';
import { EVENTS_PER_VISIT, NGN_PER_USD, WALKTHROUGH_VIDEO_URL } from '@/lib/landing';
import FaqList from './FaqList';

/* ─── DATA ─── */

const facts: { icon: LucideIcon; title: string; body: string }[] = [
    { icon: Code, title: 'One script tag', body: 'No tag manager, no build changes' },
    { icon: Feather, title: 'About 6 KB', body: 'Gzipped, and loads asynchronously' },
    { icon: EyeOff, title: 'Inputs masked', body: 'Before anything leaves the browser' },
    { icon: Smartphone, title: 'Works in apps', body: 'React Native and Expo SDK' },
];

// The install flow as the dashboard runs it (dashboard/domains/new), for a
// website and for a mobile app.
type Platform = 'web' | 'app';

const journeys: Record<Platform, { code: string; codeLabel: string; steps: { title: string; body: string }[] }> = {
    web: {
        codeLabel: 'Example tracking script',
        code: '<script async\n  src=".../tf.js"\n  data-tracking-id="your-id">\n</script>',
        steps: [
            { title: 'Add your site', body: 'Enter your domain in the dashboard and Thravic creates a tracking ID for it.' },
            { title: 'Paste the script', body: 'Copy one tag into your site’s head. There are guides for HTML, WordPress, Shopify, Webflow and Next.js.' },
            { title: 'Verify it', body: 'Thravic checks the script is live. Data appears within a few minutes of your first visitor.' },
            { title: 'Find it and fix it', body: 'Replays, heatmaps and funnels show where people struggle. Ship a fix, then compare periods.' },
        ],
    },
    app: {
        codeLabel: 'Command to install the SDK',
        code: 'npm install @thravic/react-native',
        steps: [
            { title: 'Add your app', body: 'Name it in the dashboard and Thravic creates a tracking ID for it.' },
            { title: 'Install the SDK', body: 'One package and one line of setup. It works with React Native and Expo, including Expo Go.' },
            { title: 'Verify it', body: 'Open your app once. Its first screen shows up in the dashboard within minutes.' },
            { title: 'Find it and fix it', body: 'Screens, sessions and versions sit in the same dashboard as your website.' },
        ],
    },
};

const alsoIncluded: { icon: LucideIcon; name: string; detail: string }[] = [
    { icon: FlaskConical, name: 'A/B tests', detail: 'Try two versions of a page or screen. Pro plan.' },
    { icon: Smartphone, name: 'Mobile apps', detail: 'Screens, sessions and versions from React Native and Expo.' },
    { icon: UserCheck, name: 'Visitor scores', detail: 'Who is likely to convert, and who may not come back.' },
    { icon: Bot, name: 'Bot filtering', detail: 'Bots are kept out of your numbers.' },
    { icon: Globe, name: 'Traffic sources', detail: 'Channels, referrers, search engines and social.' },
    { icon: Megaphone, name: 'UTM campaigns', detail: 'Sessions and visitors for every tagged link.' },
    { icon: Route, name: 'Pages and paths', detail: 'How people move between pages.' },
    { icon: MonitorSmartphone, name: 'Devices', detail: 'Device types, browsers and systems.' },
    { icon: Bug, name: 'Errors', detail: 'JavaScript errors, most frequent first.' },
    { icon: Gauge, name: 'Performance', detail: 'Core Web Vitals for each page.' },
    { icon: ClipboardList, name: 'Forms', detail: 'Submissions for every form.' },
    { icon: Download, name: 'Reports and webhooks', detail: 'CSV exports, and events sent to your systems.' },
];

const privacyFacts = [
    'No cookies. Visits are counted with browser storage instead.',
    'Every form input is masked in session replays.',
    'Honors Do Not Track and Global Privacy Control.',
    'Optional consent mode: nothing is tracked until the visitor opts in.',
];

/* ─── HELPERS ─── */

// "100k events/month" in a plan bullet → 100000. Null when no bullet names a limit.
function eventLimit(features: string[]): number | null {
    for (const feature of features) {
        const m = feature.replace(/,/g, '').match(/(\d+(?:\.\d+)?)\s*([km]?)\s*events/i);
        if (m) return Number(m[1]) * ({ k: 1e3, m: 1e6 }[m[2].toLowerCase() as 'k' | 'm'] ?? 1);
    }
    return null;
}

function compact(n: number): string {
    return n >= 10_000 ? `${Math.round(n / 1000).toLocaleString()}k` : (Math.round(n / 100) * 100).toLocaleString();
}

// Only shown once EVENTS_PER_VISIT is filled in from real data.
function visitsLine(features: string[]): string | null {
    const limit = eventLimit(features);
    if (!EVENTS_PER_VISIT || !limit) return null;
    return `≈ ${compact(limit / EVENTS_PER_VISIT)} visits a month`;
}

function usdLine(tier: Tier): string | null {
    if (!NGN_PER_USD || tier.currency !== 'NGN' || tier.amount <= 0) return null;
    return `≈ $${Math.round(tier.amount / NGN_PER_USD).toLocaleString()}${tier.period ?? ''}`;
}

// The words under a price
const PERIODS: Record<string, string> = { '': 'No card needed', '/mo': 'per month', '/yr': 'per year' };

function isDirectVideo(url: string) {
    return /\.(mp4|webm)(\?|$)/i.test(url);
}

/** A product screen, with its own narrower shot for phones. Sizes are display pixels. */
function Shot({ src, size, phone, phoneSize, alt, className, eager }: {
    src: string; size: [number, number]; phone: string; phoneSize: [number, number];
    alt: string; className?: string; eager?: boolean;
}) {
    return (
        <picture>
            <source media="(max-width: 520px)" srcSet={`/landing/${phone}.webp`} width={phoneSize[0]} height={phoneSize[1]} />
            <img src={`/landing/${src}.webp`} width={size[0]} height={size[1]} alt={alt} className={className ?? 'lp-shot'}
                loading={eager ? 'eager' : 'lazy'} decoding="async" />
        </picture>
    );
}

/* ─── COMPONENT ─── */
export default function LandingPage({ initialTiers }: { initialTiers: Tier[] | null }) {
    // The server normally sends the plans with the page. If it couldn't reach
    // the API, try once more from the browser; never show made-up prices.
    const [tiers, setTiers] = useState<Tier[] | null>(initialTiers);
    const [plansFailed, setPlansFailed] = useState(false);
    const [platform, setPlatform] = useState<Platform>('web');
    const journey = journeys[platform];

    useEffect(() => {
        if (initialTiers) return;
        payments.getPlans().then(({ data }) => {
            const shown = toTiers(data?.plans);
            if (shown.length) setTiers(shown);
            else setPlansFailed(true);
        });
    }, [initialTiers]);

    return (
        <div className="lp">
            <SiteHeader />
            <main id="main">
                {/* ═══ HERO ═══ */}
                <section className="lp-wrap lp-hero">
                    <h1>See why visitors leave, not just that they did.</h1>
                    <p className="lp-lead">
                        Session replays, heatmaps and conversion funnels from one lightweight script.
                        Watch real visits, find the step where people drop off, and fix it.
                    </p>
                    <div className="lp-hero-cta">
                        <Link href="/register" className="btn btn-primary btn-lg">Start free <ArrowRight size={20} aria-hidden="true" /></Link>
                        <p>Free plan, no card needed</p>
                    </div>
                    {WALKTHROUGH_VIDEO_URL && (
                        <div className="lp-video">
                            {isDirectVideo(WALKTHROUGH_VIDEO_URL)
                                ? <video src={WALKTHROUGH_VIDEO_URL} controls preload="metadata" playsInline />
                                : <iframe src={WALKTHROUGH_VIDEO_URL} title="Thravic walkthrough" loading="lazy"
                                    allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />}
                        </div>
                    )}
                    <figure>
                        <Shot src="dash" size={[1200, 826]} phone="dash_s" phoneSize={[358, 540]} eager
                            alt="The Thravic overview: visitors, pageviews, sessions, a traffic chart, people on the site right now and what changed today" />
                        <figcaption>The Thravic dashboard, shown with sample data</figcaption>
                    </figure>
                </section>

                <ul className="lp-wrap lp-facts">
                    {facts.map(({ icon: Icon, title, body }) => (
                        <li key={title}>
                            <Icon size={24} aria-hidden="true" />
                            <div><strong>{title}</strong><span>{body}</span></div>
                        </li>
                    ))}
                </ul>

                {/* ═══ REPLAYS ═══ */}
                <section id="features" className="lp-blue">
                    <div className="lp-wrap lp-stack">
                        <div className="lp-copy lp-copy-wide">
                            <h2 className="lp-h2">Watch the visit. Find the click that failed.</h2>
                            <p className="lp-lead">
                                Replay any session as it happened. Thravic lists every step beside the video and flags rage
                                clicks, so you go straight to the moment that matters.
                            </p>
                        </div>
                        <Shot src="replay" size={[1200, 978]} phone="replay_s" phoneSize={[358, 839]}
                            alt="Session replay: a visitor fills in a masked checkout form, then clicks Pay now four times with no response and leaves" />
                    </div>
                </section>

                {/* ═══ FUNNELS ═══ */}
                <section className="lp-wrap lp-band lp-side">
                    <div className="lp-copy">
                        <h2 className="lp-h2 lp-h2-md">Find the step where people give up</h2>
                        <p className="lp-lead">
                            Define the steps of your signup or checkout. Thravic shows how many visitors reach each one and
                            where the biggest drop happens.
                        </p>
                        <Link href="/demo?view=funnels" className="btn btn-outline">Open funnels in the demo</Link>
                    </div>
                    <div className="lp-side-shot">
                        <Shot src="funnels" size={[1000, 642]} phone="funnel_s" phoneSize={[358, 432]}
                            alt="Funnel from pricing to paid: 4,820 viewed pricing, 2,940 chose a plan, 1,832 started checkout, 675 paid" />
                    </div>
                </section>

                {/* ═══ HEATMAPS ═══ */}
                <section className="lp-wrap">
                    <div className="lp-panel lp-side lp-side-reverse">
                        <div className="lp-side-shot">
                            <Shot src="heat" size={[860, 588]} phone="heat_s" phoneSize={[358, 588]}
                                alt="Click heatmap of a pricing page: most clicks land on Choose Growth and on the yearly switch" />
                        </div>
                        <div className="lp-copy">
                            <h2 className="lp-h2 lp-h2-md">See what gets clicked and what never gets seen</h2>
                            <p className="lp-lead">
                                Click maps show where attention lands on each page. Scroll depth shows how far down people actually get.
                            </p>
                            <Link href="/demo?view=heatmaps" className="btn btn-outline">Open heatmaps in the demo</Link>
                        </div>
                    </div>
                </section>

                {/* ═══ INSIGHTS ═══ */}
                <section className="lp-wrap lp-band lp-center">
                    <h2 className="lp-h2 lp-h2-md">A daily read on what changed</h2>
                    <p className="lp-lead">
                        Each day Thravic reports what moved on your site, ranks it by priority and suggests what to do about it.
                    </p>
                    <Shot src="ins" size={[896, 194]} phone="ins_s" phoneSize={[418, 101]} className="lp-plain-shot"
                        alt="Notes from today: checkout loses people on mobile, and pageviews rose faster than visitors" />
                </section>

                {/* ═══ TAGLINE ═══ */}
                <section className="lp-paper">
                    <p className="lp-wrap lp-tagline">
                        <span>Your numbers say people left at checkout. Thravic shows you the button that didn’t work.</span>
                    </p>
                </section>

                {/* ═══ HOW IT WORKS ═══ */}
                <section id="how" className="lp-wrap lp-band lp-side lp-how">
                    <div className="lp-copy">
                        <h2 className="lp-h2 lp-h2-md">Live in four steps</h2>
                        <div className="lp-switch" role="group" aria-label="What are you tracking?">
                            <button type="button" aria-pressed={platform === 'web'} onClick={() => setPlatform('web')}>Website</button>
                            <button type="button" aria-pressed={platform === 'app'} onClick={() => setPlatform('app')}>Mobile app</button>
                        </div>
                        <pre className="lp-code" aria-label={journey.codeLabel} tabIndex={0}><code>{journey.code}</code></pre>
                    </div>
                    <ol className="lp-steps">
                        {journey.steps.map((step, i) => (
                            <li key={step.title}>
                                <span aria-hidden="true">{i + 1}</span>
                                <div><h3>{step.title}</h3><p>{step.body}</p></div>
                            </li>
                        ))}
                    </ol>
                </section>

                {/* ═══ ALSO INCLUDED ═══ */}
                <section className="lp-wrap lp-also">
                    <div className="lp-phonebox">
                        <img src="/landing/phone.webp" width={390} height={820} loading="lazy" decoding="async"
                            alt="The Thravic dashboard on a phone, with 27 people on the site" />
                    </div>
                    <div className="lp-also-text">
                        <h2 className="lp-h2 lp-h2-sm">Also included</h2>
                        <ul>
                            {alsoIncluded.map(({ icon: Icon, name, detail }) => (
                                <li key={name}>
                                    <Icon size={20} aria-hidden="true" />
                                    <div><h3>{name}</h3><p>{detail}</p></div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* ═══ PRIVACY ═══ */}
                <section className="lp-paper">
                    <div className="lp-wrap lp-side lp-privacy">
                        <div className="lp-copy">
                            <h2 className="lp-h2 lp-h2-md">You see the struggle, never the password.</h2>
                            <ul className="lp-checks">
                                {privacyFacts.map(fact => <li key={fact}><Check size={20} aria-hidden="true" />{fact}</li>)}
                            </ul>
                        </div>
                        <figure>
                            <Shot src="mask" size={[520, 348]} phone="mask_s" phoneSize={[326, 324]}
                                alt="A checkout form in a replay, with email, card number, expiry, CVC and name all replaced by dots" />
                            <figcaption>What you see when a visitor types their card details.</figcaption>
                        </figure>
                    </div>
                </section>

                {/* ═══ PRICING ═══ */}
                <section id="pricing" className="lp-wrap lp-band">
                    <div className="lp-copy lp-copy-wide">
                        <h2 className="lp-h2">Start free. Pay when it pays off.</h2>
                        <p className="lp-lead">Prices are in naira, paid through Paystack. Nothing renews by itself.</p>
                    </div>
                    {tiers ? (
                        <div className="lp-plans">
                            {tiers.map(tier => {
                                const extra = [usdLine(tier), visitsLine(tier.features)].filter(Boolean).join(' · ');
                                return (
                                    <div key={tier.id} className={`lp-plan${tier.highlighted ? ' is-featured' : ''}`}>
                                        <div className="lp-plan-head">
                                            <h3>{tier.name}</h3>
                                            {tier.badge && <span>{tier.badge}</span>}
                                        </div>
                                        <div>
                                            <p className="lp-plan-price">{tier.price}</p>
                                            <p className="lp-plan-sub">{PERIODS[tier.period ?? ''] ?? tier.period}{extra && ` · ${extra}`}</p>
                                        </div>
                                        <p>{tier.description}</p>
                                        <Link href="/register" className={`btn ${tier.highlighted ? 'btn-cream' : 'btn-outline'}`}>{tier.cta}</Link>
                                        <ul>
                                            {tier.features.map(feature => <li key={feature}><Check size={20} aria-hidden="true" />{feature}</li>)}
                                        </ul>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="lp-plans-status" role="status">
                            {plansFailed
                                ? <>Plans couldn’t load just now. <Link href="/register">Sign up free</Link> to see current prices in your dashboard.</>
                                : 'Loading current plans…'}
                        </p>
                    )}
                    <p className="lp-note">
                        An event is one thing a visit records: a page view, a click, a scroll milestone, an error or your own custom event.
                    </p>
                </section>

                {/* ═══ FAQ ═══ */}
                <section id="faq" className="lp-paper">
                    <div className="lp-wrap lp-side lp-questions">
                        <div className="lp-copy"><h2 className="lp-h2 lp-h2-md">Questions people ask first</h2></div>
                        <FaqList />
                    </div>
                </section>

                {/* ═══ CTA ═══ */}
                <section className="lp-blue">
                    <div className="lp-wrap lp-center">
                        <h2 className="lp-h2">Watch your first replay today.</h2>
                        <Link href="/register" className="btn btn-cream btn-lg">Start free <ArrowRight size={20} aria-hidden="true" /></Link>
                        <p>Free plan, no card needed</p>
                    </div>
                </section>
            </main>
            <SiteFooter />
        </div>
    );
}
