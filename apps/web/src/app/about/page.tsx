import Link from 'next/link';
import { TextPage } from '@/components/TextPage';

export default function AboutPage() {
    return (
        <TextPage
            title="Clear answers about your traffic"
            lead="Thravic was built on a simple idea: clarity drives growth. We help startups and businesses turn raw data into decisions."
        >
            <div className="prose">
                <section>
                    <h2>Clarity above all</h2>
                    <p>
                        Most teams have plenty of data and very few answers. We want to close that gap. Thravic shows you exactly
                        where your traffic comes from, whether that&rsquo;s a Google search, an Instagram campaign or a partner&rsquo;s link.
                    </p>
                    <p>
                        Once you can see which sources bring good visitors, you can put more into what works and stop paying for what
                        doesn&rsquo;t.
                    </p>
                </section>
                <section>
                    <h2>Built for speed</h2>
                    <p>
                        Analytics should never slow down the site it measures. The Thravic script is small and loads in the background,
                        so your pages open as fast as they did before.
                    </p>
                </section>
                <section>
                    <h2>Based on what people do</h2>
                    <p>
                        Funnels and heatmaps show how real people use your product, so you can decide from what they did and not from a guess.
                    </p>
                </section>
                <section>
                    <h2>More than numbers</h2>
                    <p>
                        Counting clicks is only the start. What matters is the path someone takes from their first visit to becoming a
                        customer. Thravic maps that path and shows you where people leave it, so you know what to fix next.
                    </p>
                </section>
            </div>
            <div className="text-page-cta">
                <h2>See what your visitors do</h2>
                <p>The free plan needs no card.</p>
                <Link href="/register" className="btn btn-lg btn-cream">Start free</Link>
            </div>
        </TextPage>
    );
}
