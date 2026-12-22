'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AuthShell } from '@/components/AuthShell';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/api';
import { CountrySelect } from '@/components/CountrySelect';
import { countryError, dateOfBirthError, latestAdultBirthDate, phoneError } from '@/lib/profile';

type View = 'loading' | 'form' | 'restricted' | 'deleted';

/**
 * Where accounts without the required profile land (Google/GitHub sign-ups and
 * accounts from before these fields existed), and where a restricted account
 * is told why. The dashboard sends people here until the profile is complete.
 */
export default function CompleteProfilePage() {
    const router = useRouter();
    const [view, setView] = useState<View>('loading');
    const [hasDateOfBirth, setHasDateOfBirth] = useState(false);
    const [form, setForm] = useState({ name: '', dateOfBirth: '', country: '', phone: '' });
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!auth.isAuthenticated()) {
            router.replace('/login');
            return;
        }
        auth.getMe().then(({ data }) => {
            if (!data) {
                router.replace('/login');
                return;
            }
            if (data.restricted) {
                setView('restricted');
                return;
            }
            if (data.profile_complete) {
                router.replace('/dashboard');
                return;
            }
            setHasDateOfBirth(!!data.date_of_birth);
            setForm({
                name: data.name || '',
                dateOfBirth: data.date_of_birth || '',
                // Values saved before these checks (free-text country, local phone) start empty.
                country: data.missing_fields.includes('country') ? '' : data.country || '',
                phone: data.phone || '',
            });
            setView('form');
        });
    }, [router]);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        const problem = (form.name.trim().length < 2 ? 'Enter your full name' : null)
            || (hasDateOfBirth ? null : dateOfBirthError(form.dateOfBirth))
            || countryError(form.country)
            || phoneError(form.phone);
        if (problem) {
            setError(problem);
            return;
        }

        setSaving(true);
        setError('');
        const { data, error: failed, details } = await auth.updateProfile({
            name: form.name,
            country: form.country,
            phone: form.phone,
            ...(hasDateOfBirth ? {} : { date_of_birth: form.dateOfBirth }),
        });
        setSaving(false);

        if (details?.accountDeleted) {
            auth.clearSession();
            setView('deleted');
        } else if (details?.restricted) {
            setView('restricted');
        } else if (failed) {
            setError(failed);
        } else if (data) {
            router.replace('/dashboard');
        }
    };

    const logout = async () => {
        await auth.logout();
        router.replace('/login');
    };

    if (view === 'loading') {
        return <AuthShell><div className="loading"><div className="spinner" /></div></AuthShell>;
    }

    if (view === 'restricted') {
        return (
            <AuthShell
                title="This account is restricted"
                lead="Thravic is only for people aged 18 or older. The dashboard is locked and this account’s sites have stopped collecting data. The account and its data will be deleted after 30 days."
            >
                <p className="auth-lead">If your date of birth was entered by mistake, contact support and we&rsquo;ll correct it.</p>
                <div className="button-row">
                    <Link href="/contact" className="btn btn-primary">Contact support</Link>
                    <button type="button" className="btn btn-secondary" onClick={logout}>Log out</button>
                </div>
            </AuthShell>
        );
    }

    if (view === 'deleted') {
        return (
            <AuthShell
                title="We can’t open an account for you"
                lead="Thravic is only for people aged 18 or older, so this account has been removed."
            >
                <Link href="/" className="btn btn-secondary">Back to home</Link>
            </AuthShell>
        );
    }

    return (
        <AuthShell
            title="Finish setting up your account"
            lead="We need a few details before you continue. Thravic is for people aged 18 or older."
        >
            {error && <p className="form-error" role="alert">{error}</p>}
            <form className="auth-form" onSubmit={submit} noValidate>
                <label className="field">
                    <span>Full name</span>
                    <input className="input" value={form.name} autoComplete="name"
                        onChange={e => setForm({ ...form, name: e.target.value })} required />
                </label>
                <div className="field-pair">
                    <label className="field">
                        <span>Date of birth</span>
                        <input type="date" className="input" value={form.dateOfBirth}
                            max={latestAdultBirthDate()} disabled={hasDateOfBirth}
                            onChange={e => setForm({ ...form, dateOfBirth: e.target.value })} required />
                    </label>
                    <div className="field">
                        <label htmlFor="cp-country">Country</label>
                        <CountrySelect id="cp-country" value={form.country} onChange={country => setForm({ ...form, country })} required />
                    </div>
                </div>
                <div className="field">
                    <label htmlFor="cp-phone">Phone number</label>
                    <input id="cp-phone" type="tel" className="input" placeholder="+234 803 123 4567" autoComplete="tel" aria-describedby="cp-phone-help"
                        value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
                    <p id="cp-phone-help" className="field-help">Include your country code.</p>
                </div>
                <button type="submit" className="btn btn-lg btn-primary" disabled={saving}>
                    {saving ? 'Saving…' : 'Continue'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={logout}>Log out</button>
            </form>
        </AuthShell>
    );
}
