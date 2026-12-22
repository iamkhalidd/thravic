'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/api';
import { CountrySelect } from '@/components/CountrySelect';
import { AuthShell, OAuthButtons } from '@/components/AuthShell';
import { countryError, dateOfBirthError, latestAdultBirthDate, phoneError } from '@/lib/profile';

export default function RegisterPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        dateOfBirth: '',
        country: '',
        phone: '',
    });
    const [confirmedAdult, setConfirmedAdult] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const problem = dateOfBirthError(formData.dateOfBirth) || countryError(formData.country) || phoneError(formData.phone)
            || (confirmedAdult ? null : 'Please confirm you are 18 or older');
        if (problem) {
            setError(problem);
            setLoading(false);
            return;
        }

        const result = await auth.register(formData.email, formData.password, formData.name, {
            date_of_birth: formData.dateOfBirth,
            country: formData.country,
            phone: formData.phone,
        });

        if (result.error) {
            setError(result.error);
            setLoading(false);
            return;
        }

        router.push('/dashboard');
    };

    return (
        <AuthShell
            title="Create your account"
            aside={{
                heading: 'Your first replay is a few minutes away.',
                text: 'Add your site, paste one script, and watch what your next visitor does.',
                note: 'Free plan, no card needed',
            }}
        >
            <OAuthButtons />
            {error && <p className="form-error" role="alert">{error}</p>}
            <form className="auth-form" onSubmit={handleSubmit} noValidate>
                <label className="field">
                    <span>Full name</span>
                    <input
                        className="input"
                        autoComplete="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                    />
                </label>
                <label className="field">
                    <span>Email</span>
                    <input
                        type="email"
                        className="input"
                        placeholder="you@example.com"
                        autoComplete="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                    />
                </label>
                <div className="field-pair">
                    <label className="field">
                        <span>Date of birth</span>
                        <input
                            type="date"
                            className="input"
                            value={formData.dateOfBirth}
                            max={latestAdultBirthDate()}
                            onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                            required
                        />
                    </label>
                    <div className="field">
                        <label htmlFor="country">Country</label>
                        <CountrySelect id="country" value={formData.country} onChange={country => setFormData({ ...formData, country })} required />
                    </div>
                </div>
                <div className="field">
                    <label htmlFor="phone">Phone number</label>
                    <input
                        id="phone"
                        type="tel"
                        className="input"
                        placeholder="+234 803 123 4567"
                        autoComplete="tel"
                        aria-describedby="phone-help"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        required
                    />
                    <p id="phone-help" className="field-help">Include your country code.</p>
                </div>
                <div className="field">
                    <label htmlFor="password">Password</label>
                    <input
                        id="password"
                        type="password"
                        className="input"
                        autoComplete="new-password"
                        aria-describedby="password-help"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        minLength={8}
                        required
                    />
                    <p id="password-help" className="field-help">Use at least 8 characters.</p>
                </div>
                <label className="field-check">
                    <input type="checkbox" checked={confirmedAdult} onChange={(e) => setConfirmedAdult(e.target.checked)} required />
                    <span>I confirm I am 18 or older. Thravic is not available to anyone under 18.</span>
                </label>
                <button type="submit" className="btn btn-lg btn-primary" disabled={loading}>
                    {loading ? 'Creating account…' : 'Start free'}
                </button>
            </form>
            <p className="field-help">
                By creating an account, you agree to our Terms of Service and <Link href="/privacy">Privacy Policy</Link>.
            </p>
            <p className="auth-foot">Already have an account? <Link href="/login">Sign in</Link></p>
        </AuthShell>
    );
}
