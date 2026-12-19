import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy — Veto',
  description: 'Learn how Veto and Neubofy handle personal information, Android permissions, encrypted command results, and data deletion.',
};

export default function PrivacyPage() {
  return (
    <main className="legal-page">
      <header className="legal-header">
        <nav className="legal-header-inner" aria-label="Main navigation">
          <Link href="/" className="legal-brand" aria-label="Veto home">VETO</Link>
          <div className="legal-nav-links">
            <Link href="/privacy" className="legal-nav-link" aria-current="page">Privacy</Link>
            <Link href="/terms" className="legal-nav-link">Terms</Link>
            <Link href="/login" className="legal-login">Login</Link>
          </div>
        </nav>
      </header>

      <article className="legal-content">
        <div className="legal-eyebrow">NEUBOFY · VETO</div>
        <h1>Privacy Policy</h1>
        <p className="legal-effective-date">Effective Date: December 19, 2026</p>
        <p className="legal-intro">
          Neubofy (“we”, “our”, “us”) operates Veto, an open-source Android phone recovery and anti-theft application and its web dashboard. This policy explains what information Veto handles, when it is accessed, and the choices available to you.
        </p>

        <section className="legal-section" id="analytics">
          <h2>1. Zero Analytics &amp; Tracking (Android App)</h2>
          <p>
            The Veto Android app contains zero analytics, advertising SDKs, or third-party trackers. It does not profile your app usage or send background analytics. The Veto web dashboard at <a href="https://veto.neubofy.in">veto.neubofy.in</a> uses privacy-friendly Vercel Analytics for aggregate page views only. You can read <a href="https://vercel.com/legal/privacy-policy">Vercel’s Privacy Policy</a>.
          </p>
        </section>

        <section className="legal-section" id="data-and-permissions">
          <h2>2. Data Collection &amp; Android Permissions</h2>
          <p>
            Veto does not passively track your location or background activity. Information such as GPS coordinates, battery status, and requested photos or videos is fetched only when you explicitly send the relevant command. Veto remains dormant between commands rather than continuously polling your device.
          </p>
          <p>Android permissions are requested only to provide the features you choose to use:</p>
          <ul>
            <li><strong>Device Administrator:</strong> Required for core security commands such as Remote Lock or Wipe.</li>
            <li><strong>Location (GPS):</strong> Location is fetched on demand only when you trigger a location recovery command.</li>
            <li><strong>Camera, Storage &amp; Network (where applicable):</strong> Used strictly to fulfil commands you explicitly trigger, such as capturing requested media or securely communicating command results.</li>
          </ul>
        </section>

        <section className="legal-section" id="storage-encryption">
          <h2>3. Data Storage, Encryption &amp; Third-Party Services</h2>
          <ul>
            <li><strong>Firebase Authentication &amp; Firestore (Google):</strong> Firebase Authentication manages sign-in and authentication tokens. Firestore stores command execution results in end-to-end encrypted form. Command execution results are end-to-end encrypted to protect confidentiality in transit and at rest; while we implement strong technical safeguards, no internet transmission or storage system can be guaranteed 100% immune to all risks.</li>
            <li><strong>Google Drive:</strong> Photos and videos captured in response to your commands are stored directly in your own Google Drive, with access restricted through your Google account.</li>
          </ul>
          <p>
            These services are provided by Google and are subject to Google’s <a href="https://policies.google.com/privacy">Privacy Policy</a> and <a href="https://firebase.google.com/support/privacy">Firebase Privacy &amp; Security information</a>.
          </p>
        </section>

        <section className="legal-section" id="google-api-policy">
          <h2>4. Google API Services User Data Policy</h2>
          <p>
            Veto’s use and transfer of information received from Google APIs adheres to the <a href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy</a>, including its Limited Use requirements.
          </p>
        </section>

        <section className="legal-section" id="your-rights">
          <h2>5. Your Rights &amp; Data Deletion</h2>
          <p>
            You can delete your Veto account and associated data directly from the dashboard settings at any time. You may also request access to, correction of, or deletion of your personal information by emailing <a href="mailto:privacy@neubofy.in">privacy@neubofy.in</a>.
          </p>
        </section>

        <section className="legal-section" id="childrens-privacy">
          <h2>6. Children’s Privacy</h2>
          <p>
            Veto is not directed to individuals under 18 without parental or guardian consent. If we learn that personal data has been collected from a person under 18 without proper consent, contact <a href="mailto:privacy@neubofy.in">privacy@neubofy.in</a> so we can promptly review and delete that information as appropriate.
          </p>
        </section>

        <section className="legal-section" id="changes-contact">
          <h2>7. Changes &amp; Contact Us</h2>
          <p>
            We may update this Privacy Policy from time to time. Updates will be posted on this page with a revised Effective Date.
          </p>
          <ul className="legal-contact-list">
            <li><strong>Privacy &amp; Data Requests:</strong> <a href="mailto:privacy@neubofy.in">privacy@neubofy.in</a></li>
            <li><strong>Security &amp; Vulnerability Reports:</strong> <a href="mailto:security@neubofy.in">security@neubofy.in</a></li>
            <li><strong>Legal Inquiries:</strong> <a href="mailto:legal@neubofy.in">legal@neubofy.in</a></li>
          </ul>
        </section>

        <div className="legal-back-row">
          <Link href="/" className="legal-back-link">← Back to Home</Link>
        </div>
      </article>

      <footer className="legal-footer">
        <nav className="legal-footer-links" aria-label="Footer navigation">
          <Link href="/">Home</Link>
          <Link href="/privacy" aria-current="page">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
        <p>© 2026 Neubofy™. All rights reserved.</p>
      </footer>
    </main>
  );
}
