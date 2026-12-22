import Link from 'next/link';
import { TextPage } from '@/components/TextPage';

export default function CookiePolicyPage() {
    return (
        <TextPage title={<>Cookie Policy</>} lead="Last Updated: October 15, 2026">
            <div className="prose">

            {/* Short version */}
            <div className="prose-card">
                <h2>The short version</h2>
                <p>
                    Thravic does not use cookies. Not on thravic.com, not in the dashboard and not in the tracker that runs on our customers&rsquo; websites. We keep a few small values in your browser&rsquo;s own storage instead, and this page lists every one of them.
                </p>
            </div>

            {/* 1. Cookies and browser storage */}
            <section>
                <h2>1. Cookies and browser storage</h2>
                <p>
                    Cookies are small files a website saves in your browser. They are sent back to the website with every request, and they are often used to follow people across different sites.
                </p>
                <p>
                    Browser storage (called local storage and session storage) also keeps small values in your browser, but it stays on your device. It is never sent anywhere on its own, and one website cannot read another website&rsquo;s storage. Session storage is cleared when you close the tab.
                </p>
                <p>
                    This policy should be read alongside our <Link href="/privacy">Privacy Policy</Link>.
                </p>
            </section>

            {/* 2. Thravic website and dashboard */}
            <section>
                <h2>2. On thravic.com and the dashboard</h2>
                <p>When you use our website or dashboard, we keep these values in your browser:</p>
                <ul>
                    <li><strong>Sign-in:</strong> <code>accessToken</code> and <code>refreshToken</code> keep you signed in. They are removed when you sign out.</li>
                    <li><strong>Settings:</strong> <code>theme</code> (light or dark), <code>tf_sidebar_collapsed</code> (sidebar open or closed) and <code>tf_live</code> (Live view settings).</li>
                    <li><strong>Ask Thravic:</strong> your chat with the assistant is kept in session storage for that tab only, so it is gone when you close the tab.</li>
                    <li><strong>Support access:</strong> when our team views an account to help with a problem, a note of this is kept in session storage for that tab.</li>
                </ul>
                <p>None of these are used for advertising, and none of them follow you to other websites.</p>
            </section>

            {/* 3. Tracker */}
            <section>
                <h2>3. On websites that use Thravic</h2>
                <p>
                    Our customers add the Thravic tracker to their own websites to count visits. The tracker sets no cookies. It keeps these values in the visitor&rsquo;s browser, on that website only:
                </p>
                <ul>
                    <li><strong>Visitor ID</strong> (<code>_tf_vid</code>): a random ID, so a returning visitor is not counted twice. It contains no name, email or other personal detail.</li>
                    <li><strong>Visit ID</strong> (<code>_tf_sid</code>): a random ID for the current visit, so pages viewed in one visit are grouped together.</li>
                    <li><strong>Waiting events</strong> (<code>_tf_queue</code>): events that could not be sent yet, for example while the visitor was offline. They are sent and removed once the connection is back.</li>
                    <li><strong>Consent answers</strong> (<code>_tf_consent</code>, <code>_tf_rec_consent</code>): the visitor&rsquo;s answer when a website asks for permission, so they are not asked again.</li>
                    <li><strong>Session recording</strong> (<code>_tf_rec</code>, <code>_tf_rec_sample</code>): only when the website owner has turned recording on. These remember whether the current visit is being recorded.</li>
                </ul>
                <p>
                    Because the values are kept per website, the tracker cannot follow a visitor from one website to another. Each website owner decides whether they need to ask visitors for permission under the laws that apply to them, and we give them the tools to do so.
                </p>
            </section>

            {/* 4. Other companies */}
            <section>
                <h2>4. Other companies</h2>
                <ul>
                    <li><strong>Google Fonts:</strong> our pages load their fonts from Google. Like any web request, this sends your IP address to Google, but Google Fonts sets no cookies.</li>
                    <li><strong>Google and GitHub sign-in:</strong> if you choose to sign in with Google or GitHub, you are sent to their website for a moment. They may set their own cookies on their own website, under their own policies.</li>
                    <li><strong>Paystack:</strong> when you pay for a plan, the payment happens on Paystack. Paystack may set its own cookies on its own website, under its own policy.</li>
                </ul>
                <p>We do not use advertising networks, social media buttons or any other third-party trackers.</p>
            </section>

            {/* 5. Clearing */}
            <section>
                <h2>5. How to clear it</h2>
                <p>
                    You can remove everything listed here at any time by clearing your browser&rsquo;s site data, usually found under &ldquo;Cookies and site data&rdquo; in your browser settings. Private or incognito windows clear it automatically when closed.
                </p>
                <p>
                    If you clear it on thravic.com you will be signed out and your settings will go back to the defaults. If you clear it on a website that uses Thravic, your next visit is simply counted as a new visitor.
                </p>
            </section>

            {/* 6. Updates */}
            <section>
                <h2>6. Changes to this policy</h2>
                <p>If we ever change what we keep in your browser, we will update this page and the &ldquo;Last Updated&rdquo; date above.</p>
            </section>

            {/* 7. Contact */}
            <section>
                <h2>7. Contact</h2>
                <p>Questions about this policy? Contact us:</p>
                <p>Email: <a href="mailto:info@thravic.com">info@thravic.com</a></p>
            </section>

                <p>Questions about this policy? Contact us at <a href="mailto:info@thravic.com">info@thravic.com</a></p>
            </div>
        </TextPage>
    );
}
