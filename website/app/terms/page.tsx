import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Terms of Service — Veto',
  description: 'Read the terms governing use of the Veto Android recovery app and web dashboard operated by Neubofy.',
};

export default function TermsPage() {
  return (
    <main className="legal-page">
      <header className="legal-header">
        <nav className="legal-header-inner" aria-label="Main navigation">
          <Link href="/" className="legal-brand" aria-label="Veto home">VETO</Link>
          <div className="legal-nav-links">
            <Link href="/privacy" className="legal-nav-link">Privacy</Link>
            <Link href="/terms" className="legal-nav-link" aria-current="page">Terms</Link>
            <Link href="/login" className="legal-login">Login</Link>
          </div>
        </nav>
      </header>

      <article className="legal-content">
        <div className="legal-eyebrow">NEUBOFY · VETO</div>
        <h1>Terms of Service</h1>
        <p className="legal-effective-date">Effective Date: December 19, 2026</p>
        <p className="legal-intro">
          These Terms govern your access to and use of Veto, operated by Neubofy (“we”, “our”, “us”), including the Veto Android app and web dashboard.
        </p>

        <section className="legal-section" id="acceptance-eligibility">
          <h2>1. Acceptance of Terms &amp; Eligibility</h2>
          <p>
            By downloading, installing, or using the Veto Android app or web dashboard, you agree to these Terms. You must be at least 18 years old, or have verifiable parental or guardian consent, to use Veto. If you do not agree to these Terms, do not use the service.
          </p>
        </section>

        <section className="legal-section" id="open-source-license">
          <h2>2. Open-Source License (GPLv3)</h2>
          <p>
            Veto is licensed under the <a href="https://www.gnu.org/licenses/gpl-3.0.en.html">GNU General Public License version 3.0 (GPLv3)</a>. Your rights to use, study, modify, and distribute the software are governed by that license. The source code is available in the <a href="https://github.com/neubofy/Veto">Veto GitHub repository</a>.
          </p>
        </section>

        <section className="legal-section" id="acceptable-use">
          <h2>3. Acceptable Use &amp; Strict Anti-Abuse Policy</h2>
          <p>
            Veto is strictly for personal or authorized device recovery and security. You may install and use Veto ONLY on devices you own or have explicit legal authorization to manage. Stalking, harassment, covert monitoring, or unauthorized surveillance is strictly prohibited. You must comply with applicable laws and respect the rights and privacy of others.
          </p>
          <p>
            Report suspected misuse to <a href="mailto:legal@neubofy.in">legal@neubofy.in</a>.
          </p>
        </section>

        <section className="legal-section" id="suspension-termination">
          <h2>4. Account Suspension &amp; Termination</h2>
          <p>
            We reserve the right to suspend or terminate access to the Veto web dashboard and related services without prior notice if we reasonably believe an account is being used for unauthorized surveillance, abuse, or a violation of these Terms or applicable law.
          </p>
        </section>

        <section className="legal-section" id="user-responsibility">
          <h2>5. User Responsibility &amp; Third-Party Services</h2>
          <p>
            You are solely responsible for securing your Google account, maintaining appropriate device backups, and avoiding accidental destructive commands, including Remote Lock or Wipe. Check each command carefully before sending it.
          </p>
          <p>
            Veto relies on third-party infrastructure and services, including Google Sign-In, Firebase, and Google Drive. Your use of those services is subject to their respective terms, policies, and availability.
          </p>
        </section>

        <section className="legal-section" id="warranties-liability">
          <h2>6. Disclaimer of Warranties &amp; Limitation of Liability</h2>
          <p>
            Veto is provided “as is” and “as available”, without warranties of any kind, whether express, implied, or statutory, to the maximum extent permitted by applicable law.
          </p>
          <p>
            To the maximum extent permitted by law, Neubofy is not liable for data loss, accidental lock or wipe commands, service interruptions, or an inability to locate or recover a lost or stolen device. You understand that recovery depends on factors outside our control, including device state, connectivity, permissions, and third-party services.
          </p>
        </section>

        <section className="legal-section" id="changes-governing-law">
          <h2>7. Changes to Terms &amp; Governing Law</h2>
          <p>
            We may update these Terms periodically by posting the revised Terms and a new Effective Date on this page. These Terms are governed by and construed in accordance with the laws of India.
          </p>
        </section>

        <section className="legal-section" id="contact">
          <h2>8. Contact Information</h2>
          <ul className="legal-contact-list">
            <li><strong>Legal &amp; Abuse Reports:</strong> <a href="mailto:legal@neubofy.in">legal@neubofy.in</a></li>
            <li><strong>Privacy Inquiries:</strong> <a href="mailto:privacy@neubofy.in">privacy@neubofy.in</a></li>
            <li><strong>Security Disclosures:</strong> <a href="mailto:security@neubofy.in">security@neubofy.in</a></li>
          </ul>
        </section>

        <div className="legal-back-row">
          <Link href="/" className="legal-back-link">← Back to Home</Link>
        </div>
      </article>

      <footer className="legal-footer">
        <nav className="legal-footer-links" aria-label="Footer navigation">
          <Link href="/">Home</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms" aria-current="page">Terms</Link>
        </nav>
        <p>© 2026 Neubofy™. All rights reserved.</p>
      </footer>
    </main>
  );
}
