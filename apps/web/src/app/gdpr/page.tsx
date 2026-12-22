import Link from 'next/link';
import { TextPage } from '@/components/TextPage';

export default function GdprPage() {
    return (
        <TextPage title={<>GDPR Compliance Statement</>} lead="Last Updated: March 17, 2026">
            <div className="prose">

            {/* 1. Introduction */}
            <section>
                <h2>1. Introduction</h2>
                <p>
                    This GDPR Compliance Statement explains how Thravic complies with the General Data Protection Regulation (EU) 2016/679 (&ldquo;GDPR&rdquo;) when processing personal data.
                </p>
                <p>
                    Thravic is committed to protecting the privacy and rights of individuals within the European Economic Area (EEA) and ensuring lawful, fair, and transparent data processing practices.
                </p>
            </section>

            {/* 2. Roles and Responsibilities */}
            <section>
                <h2>2. Roles and Responsibilities</h2>
                <p>Under GDPR:</p>
                <ul>
                    <li><strong>Thravic</strong> acts as a Data Processor</li>
                    <li>Our <strong>Customers</strong> act as Data Controllers</li>
                </ul>
                <p>We process personal data only on behalf of and under the instructions of our Customers.</p>
                <p>
                    For our customers&rsquo; own account details (name, email, date of birth, country and phone),
                    Thravic is the controller; the Privacy Policy (section 3.5) says what we keep and why.
                </p>
                <p>Customers are responsible for:</p>
                <ul>
                    <li>Determining the legal basis for processing</li>
                    <li>Obtaining user consent where required</li>
                    <li>Providing appropriate privacy notices to end-users</li>
                </ul>
            </section>

            {/* 3. Lawful Basis */}
            <section>
                <h2>3. Lawful Basis for Processing</h2>
                <p>Thravic processes personal data only where a lawful basis exists, including:</p>
                <ul>
                    <li><strong>Legitimate Interests</strong> &ndash; for analytics, performance monitoring, and service improvement</li>
                    <li><strong>Consent</strong> &ndash; where required (e.g., consent prompts shown by Customers on their websites)</li>
                    <li><strong>Legal Obligations</strong> &ndash; where processing is necessary to comply with applicable laws</li>
                </ul>
            </section>

            {/* 4. Data Protection Principles */}
            <section>
                <h2>4. Data Protection Principles</h2>
                <p>Thravic adheres to the core GDPR principles:</p>
                <div className="prose-card">
                    <h3>4.1 Lawfulness, Fairness, and Transparency</h3>
                    <p>We ensure all processing is lawful and transparent.</p>

                    <h3>4.2 Purpose Limitation</h3>
                    <p>Data is collected only for specific, explicit, and legitimate purposes (analytics and performance insights).</p>

                    <h3>4.3 Data Minimization</h3>
                    <p>We collect only the minimum amount of data necessary to provide our services.</p>

                    <h3>4.4 Accuracy</h3>
                    <p>We take reasonable steps to ensure data is accurate and up to date.</p>

                    <h3>4.5 Storage Limitation</h3>
                    <p>Data is retained only for as long as necessary and may be anonymized for long-term analytics.</p>

                    <h3>4.6 Integrity and Confidentiality</h3>
                    <p>We protect data using strong security measures including encryption and access controls.</p>
                </div>
            </section>

            {/* 5. Data Subject Rights */}
            <section>
                <h2>5. Data Subject Rights</h2>
                <p>Under GDPR, individuals have the following rights:</p>
                <ul>
                    <li><strong>Right of Access</strong> &ndash; to know what data is collected</li>
                    <li><strong>Right to Rectification</strong> &ndash; to correct inaccurate data</li>
                    <li><strong>Right to Erasure</strong> (&ldquo;Right to be Forgotten&rdquo;)</li>
                    <li><strong>Right to Restrict Processing</strong></li>
                    <li><strong>Right to Data Portability</strong></li>
                    <li><strong>Right to Object</strong> to Processing</li>
                    <li>Rights related to <strong>Automated Decision-Making</strong></li>
                </ul>
                <div className="prose-note">
                    <p>
                        <strong>Important Note:</strong> Because Thravic acts as a Data Processor, requests should be directed to the relevant Customer (Data Controller). We assist Customers in fulfilling these rights where required.
                    </p>
                </div>
            </section>

            {/* 6. Data Security Measures */}
            <section>
                <h2>6. Data Security Measures</h2>
                <p>Thravic implements appropriate technical and organizational safeguards:</p>
                <ul>
                    <li><strong>Encryption (TLS/HTTPS)</strong> for data in transit</li>
                    <li><strong>Encrypted storage</strong> for data at rest</li>
                    <li><strong>Strict role-based access controls</strong></li>
                    <li><strong>Monitoring and threat detection</strong> systems</li>
                </ul>
            </section>

            {/* 7. Data Breach Notification */}
            <section>
                <h2>7. Data Breach Notification</h2>
                <p>In the event of a personal data breach:</p>
                <ul>
                    <li>Thravic will notify affected Customers <strong>without undue delay</strong></li>
                    <li>Customers are responsible for notifying supervisory authorities and affected users where required</li>
                </ul>
            </section>

            {/* 8. Sub-Processors */}
            <section>
                <h2>8. Sub-Processors</h2>
                <p>Thravic may use trusted third-party service providers (sub-processors) such as:</p>
                <ul>
                    <li>Cloud hosting providers</li>
                    <li>Infrastructure and security services</li>
                </ul>
                <p>We ensure that all sub-processors:</p>
                <ul>
                    <li>Are GDPR-compliant</li>
                    <li>Are bound by Data Processing Agreements</li>
                    <li>Provide adequate safeguards for data protection</li>
                </ul>
            </section>

            {/* 9. International Data Transfers */}
            <section>
                <h2>9. International Data Transfers</h2>
                <p>Where personal data is transferred outside the EEA, Thravic ensures appropriate safeguards, including:</p>
                <ul>
                    <li>Standard Contractual Clauses (SCCs)</li>
                    <li>Transfers to jurisdictions with adequate protection levels</li>
                </ul>
            </section>

            {/* 10. Privacy by Design */}
            <section>
                <h2>10. Privacy by Design and Default</h2>
                <p>Thravic is built with privacy-first architecture, including:</p>
                <ul>
                    <li>Minimal data collection</li>
                    <li>IP anonymization practices</li>
                    <li>No cross-site tracking</li>
                    <li>No selling or monetization of personal data</li>
                </ul>
                <p>Default settings are configured to ensure maximum privacy protection.</p>
            </section>

            {/* 11. Data Retention */}
            <section>
                <h2>11. Data Retention</h2>
                <p>Data retention depends on Customer configuration and plan level:</p>
                <ul>
                    <li>Short-term identifiable data is minimized</li>
                    <li>Long-term analytics data is anonymized or aggregated</li>
                </ul>
            </section>

            {/* 12. Cookies */}
            <section>
                <h2>12. Cookies and Tracking Technologies</h2>
                <p>Thravic does not use cookies. The tracker keeps a few small values in the visitor&rsquo;s browser storage instead, such as a random visitor ID and visit ID, to:</p>
                <ul>
                    <li>Group page views into visits</li>
                    <li>Avoid counting a returning visitor twice</li>
                    <li>Remember the visitor&rsquo;s consent answer</li>
                </ul>
                <p>These values stay on the visitor&rsquo;s device, are kept separately for each website and cannot be used to follow a visitor across websites. The full list is in our <Link href="/cookies">Cookie Policy</Link>.</p>
                <p>Customers are responsible for:</p>
                <ul>
                    <li>Asking visitors for consent where the laws that apply to them require it, including under GDPR and the ePrivacy Directive</li>
                </ul>
            </section>

            {/* 13. DPO */}
            <section>
                <h2>13. Data Protection Officer (DPO)</h2>
                <p>At this stage, Thravic may not require a formal Data Protection Officer under GDPR Article 37.</p>
                <p>However, privacy-related inquiries can be directed to:</p>
                <p>Email: <a href="mailto:info@thravic.com">info@thravic.com</a></p>
            </section>

            {/* 14. Supervisory Authority */}
            <section>
                <h2>14. Supervisory Authority</h2>
                <p>EU users have the right to lodge complaints with their local data protection authority if they believe their rights have been violated.</p>
            </section>

            {/* 15. Updates */}
            <section>
                <h2>15. Updates to This Statement</h2>
                <p>We may update this GDPR Compliance Statement periodically. Changes will be reflected by the &ldquo;Last Updated&rdquo; date.</p>
            </section>

            {/* 16. Commitment */}
            <section>
                <h2>16. Commitment to Compliance</h2>
                <p>Thravic is committed to maintaining full GDPR compliance by:</p>
                <ul>
                    <li>Continuously improving data protection practices</li>
                    <li>Monitoring regulatory developments</li>
                    <li>Ensuring transparency and accountability</li>
                </ul>
            </section>

            {/* Final Note */}
            <div className="prose-card">
                <h2>Final Note</h2>
                <p>
                    Thravic is designed to give businesses powerful analytics capabilities without compromising user privacy, aligning with modern regulatory standards and ethical data practices.
                </p>
            </div>

                <p>Questions about GDPR compliance? Contact us at <a href="mailto:info@thravic.com">info@thravic.com</a></p>
            </div>
        </TextPage>
    );
}
