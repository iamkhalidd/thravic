'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, MapPin } from 'lucide-react';
import { TextPage } from '@/components/TextPage';

export default function ContactPage() {
    const [formState, setFormState] = useState({ name: '', email: '', type: 'Technical Support', subject: '', message: '' });
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
            const res = await fetch(`${API_BASE}/api/contact`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formState),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to send message');
            }

            setIsSubmitted(true);
        } catch (err: any) {
            setError(err.message || 'Something went wrong. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    if (isSubmitted) {
        return (
            <TextPage title="Your message is on its way" lead="Thanks for writing. Someone on our team will read it and reply by email.">
                <Link href="/" className="btn btn-lg btn-primary">Back to the home page</Link>
            </TextPage>
        );
    }

    const set = (key: keyof typeof formState) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
            setFormState({ ...formState, [key]: e.target.value });

    return (
        <TextPage wide title="Get in touch" lead="Ask us about setup, pricing or anything else. Tell us what you need and we’ll reply by email.">
            <div className="contact-grid">
                <form className="card contact-form" onSubmit={handleSubmit}>
                    <label className="field">
                        <span>Full name</span>
                        <input required className="input" autoComplete="name" value={formState.name} onChange={set('name')} />
                    </label>
                    <label className="field">
                        <span>Work email</span>
                        <input required type="email" className="input" autoComplete="email" placeholder="you@company.com" value={formState.email} onChange={set('email')} />
                    </label>
                    <label className="field">
                        <span>What is it about?</span>
                        <select className="input" value={formState.type} onChange={set('type')}>
                            <option value="Technical Support">Technical support</option>
                            <option value="Sales & Enterprise Pricing">Sales and pricing</option>
                            <option value="Business Partnerships">Partnerships</option>
                            <option value="Other">Something else</option>
                        </select>
                    </label>
                    <label className="field">
                        <span>Subject</span>
                        <input required className="input" value={formState.subject} onChange={set('subject')} />
                    </label>
                    <label className="field">
                        <span>Message</span>
                        <textarea required className="input" rows={6} value={formState.message} onChange={set('message')} />
                    </label>
                    {error && <p className="form-error" role="alert">{error}</p>}
                    <button type="submit" disabled={isLoading} className="btn btn-lg btn-primary">
                        {isLoading ? 'Sending…' : 'Send message'}
                    </button>
                </form>

                <div className="contact-info">
                    <dl>
                        <div>
                            <dt><Mail size={20} aria-hidden /> Support</dt>
                            <dd><a href="mailto:support@thravic.com">support@thravic.com</a></dd>
                        </div>
                        <div>
                            <dt><Mail size={20} aria-hidden /> Sales and partnerships</dt>
                            <dd><a href="mailto:hello@thravic.com">hello@thravic.com</a></dd>
                        </div>
                        <div>
                            <dt><MapPin size={20} aria-hidden /> Office</dt>
                            <dd>Lagos Mainland</dd>
                        </div>
                    </dl>
                    <p>Setting up a site? The <Link href="/docs">install guides</Link> cover every platform we support.</p>
                </div>
            </div>
        </TextPage>
    );
}
