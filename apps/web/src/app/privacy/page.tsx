import { TextPage } from '@/components/TextPage';

export default function PrivacyPage() {
    return (
        <TextPage title={<>Privacy Policy & Data Processing Agreement</>} lead="Last Updated: October 16, 2026">
            <div className="prose">

            {/* 1. Introduction */}
            <section>
                <h2>1. Introduction</h2>
                <p>
                    This Privacy Policy and Data Processing Agreement (&ldquo;Agreement&rdquo;) describes how Thravic (&ldquo;Thravic,&rdquo; &ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;) collects, processes, and protects data in connection with its analytics and traffic intelligence services (the &ldquo;Services&rdquo;).
                </p>
                <p>
                    By using Thravic, Customers (&ldquo;you,&rdquo; &ldquo;Controller&rdquo;) agree to the terms of this Agreement.
                </p>
                <p>
                    We use Thravic on our own public pages, such as the home page, pricing, demo and docs, to see how visitors
                    use them. It sets no cookies, every form input is masked in your browser before anything is sent, and it
                    honors Do Not Track. It never runs or records inside your signed-in dashboard.
                </p>
            </section>

            {/* 2. Scope and Roles */}
            <section>
                <h2>2. Scope and Roles</h2>
                <h3>2.1 Roles of the Parties</h3>
                <p>For the purposes of applicable data protection laws:</p>
                <ul>
                    <li><strong>Customer</strong> acts as the Data Controller</li>
                    <li><strong>Thravic</strong> acts as the Data Processor</li>
                </ul>
                <p>
                    Thravic processes personal data strictly on behalf of and under the instructions of the Customer.
                </p>
            </section>

            {/* 3. Categories of Data Processed */}
            <section>
                <h2>3. Categories of Data Processed</h2>
                <p>Thravic processes limited categories of data necessary to provide analytics services:</p>
                <div className="prose-card">
                    <h3>3.1 Traffic Source Data</h3>
                    <ul>
                        <li>Referral URLs</li>
                        <li>Campaign identifiers (UTM parameters)</li>
                        <li>Source attribution</li>
                    </ul>
                    <h3>3.2 Usage Data</h3>
                    <ul>
                        <li>Page views and session activity</li>
                        <li>Click interactions</li>
                        <li>Navigation paths and behavioral flows</li>
                    </ul>
                    <h3>3.3 Device & Technical Data</h3>
                    <ul>
                        <li>Browser and version</li>
                        <li>Operating system</li>
                        <li>Device type and screen resolution</li>
                    </ul>
                    <h3>3.4 Geographic Data</h3>
                    <ul>
                        <li>Approximate location (country/city level) derived from IP</li>
                    </ul>
                    <p>
                        <strong>IP Address Handling:</strong> IP addresses may be temporarily processed for security and geolocation purposes but are not stored in a persistent, human-readable format.
                    </p>
                </div>
                <div className="prose-card">
                    <h3>3.5 Your Account Details</h3>
                    <p>
                        For the people who sign up to Thravic (not the visitors to their websites), Thravic is
                        the controller of the following account details:
                    </p>
                    <ul>
                        <li><strong>Full name and email address:</strong> to run your account and contact you about it.</li>
                        <li><strong>Date of birth:</strong> to confirm you are 18 or older. It is shown only to you and to Thravic support, and can be corrected by support.</li>
                        <li><strong>Country and phone number:</strong> to know who our customers are, for billing, and to reach you about your account or its security.</li>
                        <li><strong>Company, job title, website and timezone</strong> (optional): to tailor reports and support to you.</li>
                    </ul>
                    <p>
                        These details are kept while your account exists and deleted with it. They are never
                        sold or used for advertising. You can view and update them under Settings &rarr; Account.
                    </p>
                </div>
            </section>

            {/* 4. Purpose of Processing */}
            <section>
                <h2>4. Purpose of Processing</h2>
                <p>Thravic processes data solely to:</p>
                <ul>
                    <li>Provide analytics and reporting services</li>
                    <li>Enable behavioral insights (e.g., session replays, heatmaps, funnels)</li>
                    <li>Improve Customer website performance</li>
                    <li>Ensure system security and integrity</li>
                </ul>
                <p><strong>Thravic does not:</strong></p>
                <ul>
                    <li>Sell or monetize personal data</li>
                    <li>Use data for advertising or profiling</li>
                    <li>Track users across unrelated websites</li>
                </ul>
            </section>

            {/* 5. Legal Basis */}
            <section>
                <h2>5. Legal Basis (Where Applicable)</h2>
                <p>Processing is carried out based on:</p>
                <ul>
                    <li>Customer&rsquo;s legitimate interests in analytics and optimization</li>
                    <li>Consent, where required and obtained by the Customer</li>
                    <li>Compliance with legal obligations</li>
                </ul>
            </section>
            <h2>Data Processing Agreement (DPA)</h2>

            {/* 6–8 */}
            <section>
                <h2>6. Subject Matter and Duration</h2>
                <p>This DPA governs the processing of personal data by Thravic for the duration of the Customer&rsquo;s use of the Services.</p>
            </section>

            <section>
                <h2>7. Nature and Purpose of Processing</h2>
                <p>Processing includes:</p>
                <ul>
                    <li>Collection, Recording, Organization</li>
                    <li>Storage, Analysis, Retrieval</li>
                    <li>Deletion or anonymization</li>
                </ul>
                <p>All strictly for providing analytics services.</p>
            </section>

            <section>
                <h2>8. Types of Personal Data</h2>
                <ul>
                    <li>Online identifiers (e.g., IP address, random visitor IDs kept in browser storage)</li>
                    <li>Device information</li>
                    <li>Behavioral interaction data</li>
                </ul>
                <p>No special categories of personal data are intentionally collected.</p>
            </section>

            {/* 9 */}
            <section>
                <h2>9. Categories of Data Subjects</h2>
                <p>Data subjects may include:</p>
                <ul>
                    <li>Website visitors</li>
                    <li>Application users</li>
                    <li>End-users interacting with Customer platforms</li>
                </ul>
            </section>

            {/* 10. Processor Obligations */}
            <section>
                <h2>10. Processor Obligations (Thravic)</h2>
                <p>Thravic agrees to:</p>

                <div className="prose-card">
                    <h3>10.1 Process Data Only on Instructions</h3>
                    <p>Process personal data only on documented instructions from the Customer unless required by law.</p>

                    <h3>10.2 Confidentiality</h3>
                    <p>Ensure that all personnel authorized to process data are bound by confidentiality obligations.</p>

                    <h3>10.3 Security Measures</h3>
                    <p>Implement appropriate technical and organizational measures, including:</p>
                    <ul>
                        <li>Encryption in transit and at rest</li>
                        <li>Access control and authentication</li>
                        <li>Monitoring and incident detection</li>
                    </ul>

                    <h3>10.4 Sub-Processors</h3>
                    <p>Thravic may engage sub-processors (e.g., cloud hosting providers), provided that:</p>
                    <ul>
                        <li>They are bound by equivalent data protection obligations</li>
                        <li>Thravic remains fully liable for their actions</li>
                    </ul>

                    <h3>10.5 Assistance to Controller</h3>
                    <p>Thravic shall assist the Customer, where reasonably possible, in:</p>
                    <ul>
                        <li>Responding to data subject requests</li>
                        <li>Ensuring compliance with GDPR, CCPA, and similar laws</li>
                        <li>Conducting data protection impact assessments (where required)</li>
                    </ul>

                    <h3>10.6 Data Breach Notification</h3>
                    <p>Thravic will notify the Customer without undue delay upon becoming aware of a personal data breach.</p>

                    <h3>10.7 Deletion or Return of Data</h3>
                    <p>Upon termination of Services, Thravic will:</p>
                    <ul>
                        <li>Delete or anonymize personal data</li>
                        <li>Retain data only where legally required</li>
                    </ul>

                    <h3>10.8 Audit Rights</h3>
                    <p>Customers may request reasonable information to verify Thravic&rsquo;s compliance with this Agreement.</p>
                </div>
            </section>

            {/* 11–13 */}
            <section>
                <h2>11. Data Retention</h2>
                <p>Data is retained only as necessary:</p>
                <ul>
                    <li>Short-term processing (e.g., IP handling) is minimized</li>
                    <li>Long-term analytics data may be anonymized</li>
                    <li>Retention periods depend on Customer plan configuration</li>
                </ul>
            </section>

            <section>
                <h2>12. Data Security</h2>
                <p>Thravic maintains industry-standard safeguards:</p>
                <ul>
                    <li><strong>Encryption:</strong> HTTPS/TLS and encrypted storage</li>
                    <li><strong>Access Control:</strong> Restricted, role-based access</li>
                    <li><strong>Minimization:</strong> Limited collection of identifiable data</li>
                </ul>
            </section>

            <section>
                <h2>13. International Data Transfers</h2>
                <p>Where data is transferred internationally, Thravic ensures appropriate safeguards such as:</p>
                <ul>
                    <li>Standard Contractual Clauses (SCCs)</li>
                    <li>Equivalent legal protections</li>
                </ul>
            </section>

            {/* 14–15 */}
            <section>
                <h2>14. Data Subject Rights</h2>
                <p>End-users have the right to:</p>
                <ul>
                    <li>Access their personal data</li>
                    <li>Request correction or deletion</li>
                    <li>Restrict or object to processing</li>
                    <li>Request data portability</li>
                </ul>
                <p>Requests should be directed to the Customer (data controller).</p>
            </section>

            <section>
                <h2>15. Opt-Out Mechanisms</h2>
                <p>Users may opt out of tracking via:</p>
                <ul>
                    <li>Browser &ldquo;Do Not Track&rdquo; settings</li>
                    <li>Customer-provided consent tools</li>
                    <li>Script blocking mechanisms</li>
                </ul>
            </section>

            {/* 16–18 */}
            <section>
                <h2>16. Third-Party Disclosure</h2>
                <p>Data is not sold or shared for advertising. Disclosure occurs only:</p>
                <ul>
                    <li>When legally required</li>
                    <li>To protect system integrity</li>
                    <li>To essential service providers under strict agreements</li>
                </ul>
            </section>

            <section>
                <h2>17. Children&rsquo;s Data</h2>
                <p>
                    Thravic accounts are only for people aged 18 or older; sign-up asks for a date of birth and
                    refuses anyone younger. If we learn that an account belongs to someone under 18, it is
                    restricted at once (its dashboard is locked and its sites stop collecting data) and deleted
                    with its data after 30 days, unless the date of birth was entered by mistake and support
                    corrects it.
                </p>
                <p>Thravic does not knowingly collect data from children under applicable legal age thresholds.</p>
            </section>

            <section>
                <h2>18. Changes to This Agreement</h2>
                <p>We may update this Agreement periodically. Updates will be reflected by the &ldquo;Last Updated&rdquo; date.</p>
            </section>

            {/* 19–20 */}
            <section>
                <h2>19. Contact Information</h2>
                <p>For privacy-related inquiries:</p>
                <p>Email: <a href="mailto:info@thravic.com">info@thravic.com</a></p>
            </section>

            <div className="prose-card">
                <h2>20. Final Statement</h2>
                <p>
                    Thravic is built on a privacy-first, compliance-driven foundation, ensuring that Customers can access powerful analytics while maintaining the trust, security, and rights of their users.
                </p>
            </div>

                <p>Questions about our privacy practices? Contact us at <a href="mailto:info@thravic.com">info@thravic.com</a></p>
            </div>
        </TextPage>
    );
}
