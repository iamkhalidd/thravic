import Link from 'next/link';
import { ThemedLogo } from './ThemedLogo';

const GROUPS = [
    { title: 'Product', links: [['Features', '/#features'], ['Pricing', '/#pricing'], ['Live demo', '/demo'], ['Compare', '/compare']] },
    { title: 'Help', links: [['Docs', '/docs'], ['React Native', '/docs/react-native'], ['Contact', '/contact']] },
    { title: 'Company', links: [['About', '/about'], ['Privacy', '/privacy'], ['Cookies', '/cookies'], ['GDPR', '/gdpr']] },
];

/** The footer of every public page. */
export function SiteFooter() {
    return (
        <footer className="site-footer">
            <div className="lp-wrap site-footer-in">
                <div>
                    <Link href="/" aria-label="Thravic home"><ThemedLogo height={32} /></Link>
                    <p>© {new Date().getFullYear()} Thravic</p>
                </div>
                <nav className="site-footer-nav" aria-label="Footer">
                    {GROUPS.map(group => (
                        <div key={group.title}>
                            <h2>{group.title}</h2>
                            <ul>
                                {group.links.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}
                            </ul>
                        </div>
                    ))}
                </nav>
            </div>
        </footer>
    );
}
