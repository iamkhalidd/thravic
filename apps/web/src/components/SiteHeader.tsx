'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { ThemedLogo } from './ThemedLogo';

const LINKS = [
    { label: 'Features', href: '/#features' },
    { label: 'How it works', href: '/#how' },
    { label: 'Pricing', href: '/#pricing' },
    { label: 'Live demo', href: '/demo' },
];

/** The header of every public page. Phones get a menu button instead of the links. */
export function SiteHeader() {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    const [section, setSection] = useState<string | null>(null);

    // On the home page, mark the section crossing the middle of the screen as current
    useEffect(() => {
        if (pathname !== '/') return;
        const els = LINKS.filter(l => l.href.startsWith('/#'))
            .map(l => document.getElementById(l.href.slice(2)))
            .filter((el): el is HTMLElement => !!el);
        const inView = new Set<string>();
        const io = new IntersectionObserver(entries => {
            for (const e of entries) {
                if (e.isIntersecting) inView.add(e.target.id);
                else inView.delete(e.target.id);
            }
            const first = els.find(el => inView.has(el.id));
            setSection(first ? `/#${first.id}` : null);
        }, { rootMargin: '-45% 0px -50% 0px' });
        els.forEach(el => io.observe(el));
        return () => io.disconnect();
    }, [pathname]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open]);

    const current = (href: string) => (href === section ? 'location' as const : undefined);
    const close = () => setOpen(false);

    return (
        <header className="site-header">
            <a className="skip-link" href="#main">Skip to content</a>
            <nav className="site-bar" aria-label="Main">
                <Link href="/" aria-label="Thravic home" onClick={close}><ThemedLogo height={28} /></Link>
                <ul className="site-links">
                    {LINKS.map(l => (
                        <li key={l.href}><Link href={l.href} aria-current={current(l.href)}>{l.label}</Link></li>
                    ))}
                </ul>
                <div className="site-actions">
                    <ThemeToggle />
                    <Link href="/login" className="site-login">Log in</Link>
                    <Link href="/register" className="btn btn-primary">Start free</Link>
                    <button type="button" className="site-toggle" aria-expanded={open} aria-controls="site-menu"
                        aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(o => !o)}>
                        {open ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </nav>
            {open && (
                <ul id="site-menu" className="site-menu">
                    {[...LINKS, { label: 'Log in', href: '/login' }].map(l => (
                        <li key={l.href}><Link href={l.href} onClick={close} aria-current={current(l.href)}>{l.label}</Link></li>
                    ))}
                </ul>
            )}
        </header>
    );
}
