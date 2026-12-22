import type { Metadata } from 'next';
import Link from 'next/link';
import { TextPage } from '@/components/TextPage';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata(
    '/docs/react-native',
    'React Native and Expo analytics',
    'Track screens, sessions, app versions and devices, and run A/B tests, in a React Native or Expo app with the @thravic/react-native SDK, in the same dashboard as your website.',
);

// Mirrors packages/sdk-react-native/README.md; keep the two in step.

const OPTIONS: [string, string, string][] = [
    ['bundleId', "'app'", 'Your bundle ID. Screens are recorded as app://com.acme.shop/Home.'],
    ['appVersion', 'none', 'Shown under Versions. In Expo, use Application.nativeApplicationVersion from expo-application.'],
    ['apiUrl', 'Thravic', 'Where events are sent. The code in your dashboard fills it in.'],
    ['sessionTimeoutMinutes', '30', 'Time in the background after which the next open starts a new session.'],
    ['flushIntervalSeconds', '10', 'How often queued events are sent.'],
    ['debug', 'false', 'Log every event to the console.'],
];

function Code({ children }: { children: string }) {
    return <pre><code>{children}</code></pre>;
}

export default function ReactNativeDocsPage() {
    return (
        <TextPage title={<>React Native and Expo</>} lead={<>Track screens, sessions, app versions and devices, plus your own events, in the same dashboard as your website.
                    The SDK works in Expo Go and needs no config plugin.</>}>
            <div className="prose">

                <h2>1. Add your app</h2>
                <p>
                    In the dashboard, choose <strong>Add website or app</strong>, then <strong>Mobile app</strong>.
                    Enter the app&apos;s name and bundle ID. You get a tracking ID and the exact code for your app.
                </p>

                <h2>2. Install</h2>
                <h3>Expo</h3>
                <Code>{'npx expo install @thravic/react-native @react-native-async-storage/async-storage'}</Code>
                <h3>React Native CLI</h3>
                <Code>{'npm install @thravic/react-native @react-native-async-storage/async-storage\nnpx pod-install'}</Code>

                <h2>3. Start tracking</h2>
                <p>Call <code>init</code> once, as early as you can, with the values from your dashboard:</p>
                <Code>{`import { Thravic } from '@thravic/react-native';

Thravic.init('TF-1A2B3C4D', {
  bundleId: 'com.acme.shop',
  appVersion: '1.4.0',
});`}</Code>
                <div>
                    <table>
                        <thead>
                            <tr><th>Option</th><th>Default</th><th>What it does</th></tr>
                        </thead>
                        <tbody>
                            {OPTIONS.map(([name, def, what]) => (
                                <tr key={name}>
                                    <td><code>{name}</code></td>
                                    <td><code>{def}</code></td>
                                    <td>{what}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <h2>4. Track screens</h2>
                <h3>React Navigation</h3>
                <Code>{`import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { Thravic } from '@thravic/react-native';

const navigationRef = createNavigationContainerRef();

export default function App() {
  return (
    <NavigationContainer ref={navigationRef} onReady={() => Thravic.trackNavigation(navigationRef)}>
      {/* ... */}
    </NavigationContainer>
  );
}`}</Code>
                <h3>Expo Router</h3>
                <Code>{`// app/_layout.tsx
import { Stack, useNavigationContainerRef } from 'expo-router';
import { useEffect } from 'react';
import { Thravic } from '@thravic/react-native';

Thravic.init('TF-1A2B3C4D', { bundleId: 'com.acme.shop' });

export default function Layout() {
  const ref = useNavigationContainerRef();
  useEffect(() => Thravic.trackNavigation(ref), [ref]);
  return <Stack />;
}`}</Code>
                <h3>By hand</h3>
                <Code>{"Thravic.screen('Checkout');"}</Code>

                <h2>Events and users</h2>
                <Code>{`Thravic.track('purchase', { amount: 49, currency: 'USD' });
Thravic.identify('user-42');`}</Code>
                <p>Use your events as funnel steps, or send them to your own systems with webhooks.</p>

                <h2>A/B tests</h2>
                <p>
                    Needs version 0.2.0 or later. Create a test under <strong>Experiments</strong> in the dashboard (Pro plan), start it,
                    then ask for the user&apos;s version where the screen changes:
                </p>
                <Code>{`import { Thravic, useVariant } from '@thravic/react-native';

function Paywall() {
  const version = useVariant('new-paywall'); // undefined while loading
  if (version === undefined) return null;
  return version === 'b' ? <NewPaywall /> : <OldPaywall />;
}

// when the user reaches the test's goal
Thravic.track('signup');`}</Code>
                <p>
                    Outside a component, <code>await Thravic.variant(&apos;new-paywall&apos;)</code> gives the same answer. You get a version id
                    from the dashboard, or <code>null</code> for the original: the user isn&apos;t in the test, the test isn&apos;t running, the user
                    opted out, or the tests couldn&apos;t load within 3 seconds.
                </p>
                <p>
                    A user always gets the same version, in the app and on your website. The dashboard counts the goals each version reaches
                    and calls a winner once one version has a 95% chance of being the best.
                </p>

                <h2>Privacy</h2>
                <Code>{`Thravic.optOut(); // stops tracking and drops unsent events; remembered across launches
Thravic.optIn();
Thravic.isOptedOut();`}</Code>
                <p>
                    The SDK stores a random visitor ID on the device. It doesn&apos;t read the advertising ID, contacts, location
                    or any other data that needs a permission. Thravic gets the country from the request IP and then discards the IP.
                </p>

                <h2>What you see in the dashboard</h2>
                <ul>
                    <li><strong>Overview:</strong> users, screen views, sessions, bounce rate and session length.</li>
                    <li><strong>Screens:</strong> views, time on screen, entries and exits for each screen.</li>
                    <li><strong>Paths and funnels:</strong> how people move between screens, and where they drop off.</li>
                    <li><strong>Versions and devices:</strong> app versions, OS versions and device models.</li>
                    <li><strong>Experiments:</strong> each version&apos;s users, goals and chance of being the best.</li>
                </ul>

                <h2>How it works</h2>
                <ul>
                    <li>A session starts when the app opens and ends when it goes to the background. Coming back within the session timeout continues the same session.</li>
                    <li>Events are queued on the device and sent in batches. Failed sends are retried, including after a restart, and up to 1,000 events are kept offline.</li>
                    <li>Every event carries the OS and its version, device model, app version, screen size and language.</li>
                </ul>

                <p>
                    <Link href="/register">Create a free account</Link> to get your tracking ID.
                </p>
            </div>
        </TextPage>
    );
}
