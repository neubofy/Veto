'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { auth } from '@/lib/firebaseClient';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { accountManager } from '@/lib/accountManager';
import { getAccountFirebase } from '@/lib/firebaseMultiAuth';
import { motion } from 'framer-motion';
import { Activity, ArrowUpRight, BellRing, Camera, Code2, HardDrive, LockKeyhole, MapPin, MessageSquare, Radio, ShieldCheck, Smartphone, Terminal, Volume2, Wifi } from 'lucide-react';

const socials = [
  { label: 'GitHub', href: 'https://github.com/neubofy' },
  { label: 'Instagram', href: 'https://instagram.com/neubofy' },
  { label: 'X / Twitter', href: 'https://x.com/neubofy' },
  { label: 'Facebook', href: 'https://facebook.com/neubofy' },
  { label: 'Telegram', href: 'https://t.me/neubofy' },
];
const emails = [
  { label: 'Support', address: 'support@neubofy.in' },
  { label: 'General contact', address: 'contact@neubofy.in' },
  { label: 'Feedback', address: 'feedback@neubofy.in' },
  { label: 'Security & incidents', address: 'incident@neubofy.in' },
  { label: 'Services', address: 'services@neubofy.in' },
  { label: 'Press & media', address: 'press@neubofy.in' },
  { label: 'Legal', address: 'legal@neubofy.in' },
  { label: 'Direct / CEO', address: 'ceo@neubofy.in' },
];
const commands = [
  ['veto locate', 'Turns on GPS (with the required ADB permission) and returns coordinates, accuracy and battery level.'],
  ['veto theft [end]', 'Starts or stops Theft Mode, including lock, Do Not Disturb, GPS, location and sensor monitoring.'],
  ['veto ring [secs]', 'Runs the full-volume siren for up to 30 minutes.'],
  ['veto lock [msg]', 'Locks the device and optionally displays a lock-screen message.'],
  ['veto photo [front|back] [flash]', 'Captures a photo and uploads it to your Google Drive.'],
  ['veto audio [5-300]', 'Records quiet background audio for 5–300 seconds and saves it to Drive.'],
  ['veto video [front|back] [flash]', 'Records a 30-second background video and saves it to Drive.'],
  ['veto stats', 'Returns device, Android, battery, carrier, SIM number(s), IP and nearby Wi-Fi details.'],
  ['veto flash [on|off]', 'Toggles or blinks the flashlight.'],
  ['veto gps [on|off]', 'Toggles location services (requires ADB WRITE_SECURE_SETTINGS permission).'],
  ['veto nodisturb [on|off]', 'Turns Do Not Disturb on or off.'],
  ['veto ringermode [normal|vibrate|silent]', 'Changes the phone ringer profile.'],
  ['veto help', 'Returns the command list.'],
];
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', name: 'Neubofy', url: 'https://neubofy.in', sameAs: socials.map((s) => s.href), email: emails.map((e) => 'mailto:' + e.address) },
    { '@type': 'Person', name: 'Pawan Washudev', url: 'https://gravatar.com/pawanwashudevofficial', image: 'https://0.gravatar.com/avatar/f1b5ad3b6a5c5ff2617ea5477983f25a265036eee4f453f3c4806fb78c894494?s=256&d=initials', jobTitle: 'Founder, Neubofy', worksFor: { '@type': 'Organization', name: 'Neubofy', url: 'https://neubofy.in' } },
    {
      '@type': 'SoftwareApplication', name: 'Veto', applicationCategory: 'SecurityApplication', operatingSystem: 'Android 7.0 and later',
      description: 'A free, open-source, dormant zero-trust Android recovery and anti-theft app with a web dashboard, SMS control, messaging-app notification replies, automatic Theft Mode, on-demand location, siren, device locking, telemetry and private Google Drive media capture.',
      url: 'https://veto.neubofy.in', downloadUrl: 'https://github.com/neubofy/Veto/releases', license: 'https://github.com/neubofy/Veto/blob/main/LICENSE', isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      author: { '@type': 'Organization', name: 'Neubofy', url: 'https://neubofy.in' },
      featureList: ['Dormant until a command or configured security event', 'Encrypted multi-account web dashboard', 'Remote control over SMS without mobile data', 'Messaging-app notification reply commands', 'Automatic Theft Mode on SIM removal or wrong lock-screen PIN limit', 'Full-volume siren that overrides silent mode and Do Not Disturb', 'On-demand GPS and device location', 'Photo, audio and video capture saved directly to the owner’s Google Drive', 'Remote device lock, flashlight and Do Not Disturb controls', 'SIM details, battery, carrier, IP and nearby Wi-Fi telemetry', 'In-app command and permission test sandbox'],
    },
    { '@type': 'WebSite', name: 'Veto', url: 'https://veto.neubofy.in', publisher: { '@type': 'Organization', name: 'Neubofy', url: 'https://neubofy.in' } },
  ],
};
const sectionStyle = { width: '100%', maxWidth: '1120px', margin: '0 auto', padding: 'clamp(3.5rem, 7vw, 5.5rem) clamp(1rem, 4vw, 1.5rem)' };
const cardStyle = { background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: '18px', padding: 'clamp(1.15rem, 3vw, 1.6rem)', minWidth: 0, height: '100%' };
const paragraphStyle = { color: 'var(--text-secondary)', lineHeight: 1.75, fontSize: '0.96rem' };

export default function LandingPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [downloads, setDownloads] = useState<number | null>(null);
  useEffect(() => {
    fetch('/api/downloads').then((r) => r.json()).then((d) => { if (typeof d.downloads === 'number') setDownloads(d.downloads); }).catch(() => undefined);
  }, []);
  useEffect(() => {
    let unsubscribe: () => void = () => undefined;
    const uid = accountManager.getActiveAccountUid() || accountManager.getStoredAccounts()[0]?.uid;
    const activeAuth = uid ? getAccountFirebase(uid).auth : auth;
    if (!activeAuth) {
      const timer = setTimeout(() => setLoadingAuth(false), 0);
      return () => clearTimeout(timer);
    }
    unsubscribe = onAuthStateChanged(activeAuth, (currentUser) => { setUser(currentUser); setLoadingAuth(false); });
    return () => unsubscribe();
  }, []);
  const handleLogout = async () => {
    const uid = accountManager.getActiveAccountUid() || accountManager.getStoredAccounts()[0]?.uid;
    if (uid) {
      try { const { auth: accountAuth } = getAccountFirebase(uid); if (accountAuth) await signOut(accountAuth); } catch { /* Continue local cleanup. */ }
      accountManager.removeAccount(uid);
    }
    if (auth) await signOut(auth);
    setUser(null);
  };
  return (
    <main className="veto-home" style={{ minHeight: '100vh', color: 'var(--text-primary)' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <nav className="veto-nav" aria-label="Main navigation">
        <Link href="/" aria-label="Veto home" className="veto-brand"><img src="/icon.png" width="36" height="36" alt="" /><span>VETO</span><small>ANDROID RECOVERY</small></Link>
        <div className="veto-nav-links">
          <a href="#features">Features</a><a href="#channels">Control channels</a><a href="#commands">Commands</a><a href="#security">Security</a><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>
          {loadingAuth ? <span className="veto-auth-placeholder">Checking…</span> : user ? <><Link className="btn btn-primary" href="/dashboard">Dashboard</Link><button className="btn btn-danger" onClick={handleLogout} type="button">Sign out</button></> : <Link className="btn btn-primary" href="/login">Sign in</Link>}
        </div>
      </nav>
      <motion.section initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, ease: 'easeOut' }} className="veto-hero">
        <div className="veto-hero-glow" /><div className="veto-hero-inner">
          <div className="veto-eyebrow"><ShieldCheck size={17} /> FREE · OPEN SOURCE · GPL-3.0</div>
          <h1>Dormant by design.<br /><span>Ready when your phone isn’t.</span></h1>
          <p className="veto-hero-copy">Hey, I’m Pawan. I built Veto at Neubofy because phone recovery should not mean running a location tracker all day or handing private media to another company. Veto is a free, open-source Android recovery and anti-theft app that stays quiet until you send a command—or a configured security event triggers it.</p>
          <div className="veto-hero-actions">
            <Link href={user ? '/dashboard' : '/login'} className="btn btn-primary">{loadingAuth ? 'Checking dashboard…' : user ? 'Open dashboard' : 'Sign in to dashboard'} <ArrowUpRight size={17} /></Link>
            <a href="/api/latest-apk" className="btn">Download Android app <ArrowUpRight size={17} /></a>
            <a href="https://github.com/neubofy/Veto" target="_blank" rel="noopener noreferrer" className="btn"><Code2 size={17} /> View source</a>
          </div>
          <div className="veto-meta-line"><span>Android 7.0+</span><span>GPLv3</span><span>No ads</span><span>Built at Neubofy</span>{downloads !== null && <span>{downloads.toLocaleString()} downloads</span>}</div>
        </div>
      </motion.section>
      <section className="veto-origin"><div style={{ ...sectionStyle, paddingTop: '1.5rem', paddingBottom: '1.5rem' }}><p style={paragraphStyle}><strong style={{ color: 'var(--text-primary)' }}>Origin & credit:</strong> Veto began as a substantial modification of <a href="https://gitlab.com/fmd-foss/fmd-android" target="_blank" rel="noopener noreferrer">fmd-android</a> by the fmd-foss team. The original project deserves credit for its foundational engineering. I reworked the experience and built the features I wanted for everyday recovery: an encrypted multi-account dashboard, private Google Drive capture, automatic Theft Mode, a full-volume siren and on-demand GPS.</p></div></section>
      <section id="features"><div style={sectionStyle}>
        <div className="veto-section-heading"><span className="veto-kicker">WHAT VETO DOES</span><h2>Built around real phone-recovery situations.</h2><p style={paragraphStyle}>The goal is straightforward: give you useful ways to reach and secure your Android phone, even when you are borrowing someone else’s device or your own phone has lost internet access.</p></div>
        <div className="veto-grid veto-grid-2">
          <article style={cardStyle}><MapPin color="#58a6ff" size={27} /><h3>On-demand GPS without 24/7 tracking</h3><p style={paragraphStyle}>Request your phone’s current coordinates, accuracy and battery level when you need them. Keep GPS off in daily use; with the required ADB permission, Veto can turn location services on remotely for a recovery request.</p></article>
          <article style={cardStyle}><Smartphone color="#58a6ff" size={27} /><h3>A dashboard made for a borrowed phone</h3><p style={paragraphStyle}>Open Veto from a friend’s or stranger’s browser. Authorize your dedicated Veto device account, then sign out of your Google account in that browser. Multi-account switching keeps device sessions separate, while your PIN is requested again after refresh.</p></article>
          <article style={cardStyle}><BellRing color="#58a6ff" size={27} /><h3>Smart, auto-triggered Theft Mode</h3><p style={paragraphStyle}>Theft Mode can trigger when the SIM is removed or the wrong lock-screen PIN limit is reached, and can also be started manually. It distinguishes activity such as movement, walking steps, pocket removal, charger unplugging, screen-on, USB connection and airplane-mode changes from a phone that is charging and left undisturbed. It resumes after a force restart and can stop when you regain control with a recovery command.</p></article>
          <article style={cardStyle}><Volume2 color="#58a6ff" size={27} /><h3>Unstoppable full-volume siren</h3><p style={paragraphStyle}>The veto ring command runs a continuous siren, forces alarm volume to 100% and is designed to sound through silent, vibrate and Do Not Disturb modes. Set a duration up to 30 minutes.</p></article>
          <article style={cardStyle}><Camera color="#58a6ff" size={27} /><h3>Ghost media capture to your Drive</h3><p style={paragraphStyle}>Request a front or rear photo, quiet audio recording from 5 to 300 seconds, or a 30-second background video with optional flash and audio. The locked-screen photo flow is designed to wake the screen like a normal incoming notification without showing a notification banner. Files go straight to your own Google Drive, not a Veto-hosted media store; access remains tied to your Google account.</p></article>
          <article style={cardStyle}><Activity color="#58a6ff" size={27} /><h3>Thief SIM number & full telemetry</h3><p style={paragraphStyle}>The stats command reports device model, Android version, battery level, carrier, active SIM phone number(s), IP addresses and nearby Wi-Fi networks.</p></article>
          <article style={cardStyle}><LockKeyhole color="#58a6ff" size={27} /><h3>Remote device controls</h3><p style={paragraphStyle}>Lock the phone with an optional lock-screen message, toggle the flashlight, manage Do Not Disturb and change the ringer profile from a remote command.</p></article>
          <article style={cardStyle}><Terminal color="#58a6ff" size={27} /><h3>In-app command test sandbox</h3><p style={paragraphStyle}>Try commands and verify system permissions directly on the Android device before relying on Veto during recovery.</p></article>
        </div>
      </div></section>
      <section id="channels" className="veto-band"><div style={sectionStyle}>
        <div className="veto-section-heading"><span className="veto-kicker">FOUR INDEPENDENT CONTROL CHANNELS</span><h2>Reach your phone in more than one way.</h2><p style={paragraphStyle}>Veto is designed for the moment when you do not have your own laptop, browser session or mobile data connection available.</p></div>
        <div className="veto-grid veto-grid-2">
          <article style={cardStyle}><Smartphone color="#58a6ff" size={25} /><h3>1. Web dashboard (FCM)</h3><p style={paragraphStyle}>Send remote commands, view interactive Google Maps location, review device telemetry and open recovery media links. The dashboard uses a dedicated device-account session rather than requiring your main Google account to stay signed in on a borrowed browser.</p></article>
          <article style={cardStyle}><MessageSquare color="#58a6ff" size={25} /><h3>2. Offline SMS</h3><p style={paragraphStyle}>Send commands from any nearby phone over cellular SMS when the lost phone has no mobile data or Wi-Fi. Use your PIN from an untrusted number, or configure allowed contacts for simpler commands.</p></article>
          <article style={cardStyle}><Radio color="#58a6ff" size={25} /><h3>3. Messaging-app notification replies</h3><p style={paragraphStyle}>Send a command to your phone through supported notification-reply workflows in apps such as Telegram, WhatsApp, Signal and Matrix. Authentication follows your configured PIN and sender rules.</p></article>
          <article style={cardStyle}><Wifi color="#58a6ff" size={25} /><h3>4. In-app test sandbox</h3><p style={paragraphStyle}>Run test commands and check system permissions directly on the Android device, so you can understand the behavior before relying on Veto during recovery.</p></article>
        </div>
      </div></section>
      <section id="commands"><div style={sectionStyle}>
        <div className="veto-section-heading"><span className="veto-kicker">REMOTE COMMANDS</span><h2>One short command for each action.</h2><p style={paragraphStyle}>Use these from the dashboard, SMS or supported messaging-app notification replies. SMS format: <code>veto [PIN] [command]</code>, or <code>veto [command]</code> from an allowed contact.</p></div>
        <div className="veto-command-list">{commands.map(([command, description]) => <div className="veto-command-row" key={command}><code>{command}</code><p>{description}</p></div>)}</div>
      </div></section>
      <section id="security" className="veto-band"><div style={sectionStyle}>
        <div className="veto-section-heading"><span className="veto-kicker">SECURITY & PRIVACY</span><h2>Your recovery data should stay yours.</h2><p style={paragraphStyle}>Veto is built to reduce unnecessary collection and keep control of sensitive recovery data with the device owner.</p></div>
        <div className="veto-grid veto-grid-2">
          <article style={cardStyle}><LockKeyhole color="#58a6ff" size={25} /><h3>PIN-protected encrypted web channel</h3><p style={paragraphStyle}>Web commands and responses are encrypted client-side using AES-256-GCM. Keys are derived with PBKDF2-HMAC-SHA256 (100,000 iterations) from your PIN and Firebase UID. The PIN stays in memory and is requested again after a refresh.</p></article>
          <article style={cardStyle}><HardDrive color="#58a6ff" size={25} /><h3>Media stored in your Google Drive</h3><p style={paragraphStyle}>Photos, audio and video upload directly to your own Drive using the narrow drive.file scope. A Drive link alone does not make the file public; access requires your Google account.</p></article>
          <article style={cardStyle}><ShieldCheck color="#58a6ff" size={25} /><h3>Account-scoped database access</h3><p style={paragraphStyle}>Firestore rules restrict clients to their own users and command-history documents. Writes are handled through verified Firebase Admin SDK API routes.</p></article>
          <article style={cardStyle}><Activity color="#58a6ff" size={25} /><h3>Dormant operation and no ads</h3><p style={paragraphStyle}>Veto does not continuously poll GPS. It responds to commands and configured security events. The app has no advertising SDK; Firebase Crashlytics is used for crash diagnostics and the hosted dashboard uses Vercel Analytics.</p></article>
        </div>
        <div className="veto-permission-note"><strong>Android permission note:</strong> Android restricts changing system location settings. To let Veto toggle GPS remotely, connect the phone to a computer once and run:<pre><code>adb shell pm grant com.neubofy.veto android.permission.WRITE_SECURE_SETTINGS</code></pre><span>Feature availability can vary by Android version, device permissions and manufacturer restrictions. Keep a strong screen lock enabled. Veto complements Google Find Hub; it does not replace it.</span></div>
      </div></section>
      <section className="veto-tech-section"><div style={{ ...sectionStyle, paddingTop: '1rem', paddingBottom: '2.5rem' }}><details className="veto-tech-details"><summary>Technical stack &amp; self-hosting notes</summary><div className="veto-tech-content"><h3>Android application</h3><p>Kotlin, Android XML and ViewBinding, Material 3, CameraX, WorkManager, EncryptedSharedPreferences, Gson, Firebase Authentication, Cloud Messaging, Firestore and Crashlytics, plus the Google Drive REST API using the drive.file scope.</p><h3>Web dashboard</h3><p>Next.js App Router, TypeScript, React 19, Firebase Client and Admin SDKs, the Web Crypto API and Vercel.</p><h3>Build the Android app</h3><ol><li>Open the project in Android Studio with JDK 17 and Android SDK 36.</li><li>Create a Firebase project, register com.neubofy.veto and add google-services.json inside app/.</li><li>Enable Google Sign-In, Firestore and Firebase Cloud Messaging.</li><li>Run <code>./gradlew assembleDebug</code>.</li></ol><h3>Run the web dashboard</h3><ol><li>Run <code>cd website &amp;&amp; npm install</code>.</li><li>Configure the Firebase Client and Admin environment variables.</li><li>Deploy <code>website/firestore.rules</code> to Firestore.</li><li>Run <code>npm run dev</code> or deploy the website to Vercel.</li></ol><p>For full setup notes and configuration details, see the <a href="https://github.com/neubofy/Veto#self-hosting--building-from-source" target="_blank" rel="noopener noreferrer">README build guide</a>.</p></div></details></div></section>
      <section><div style={{ ...sectionStyle, textAlign: 'center' }}><span className="veto-kicker">GET VETO READY</span><h2 style={{ fontSize: 'clamp(1.9rem, 4vw, 2.7rem)', letterSpacing: '-0.04em', margin: '0.65rem 0 1rem' }}>Set it up before you need it.</h2><p style={{ ...paragraphStyle, maxWidth: '720px', margin: '0 auto 1.5rem' }}>Install Veto, complete the required permission setup, link your Google Drive for recovery media and test the commands on your own phone. Veto is free and open source under GPL-3.0.</p><div className="veto-hero-actions" style={{ justifyContent: 'center' }}><a href="/api/latest-apk" className="btn btn-primary">Download latest APK <ArrowUpRight size={17} /></a><a href="https://github.com/neubofy/Veto/releases" className="btn" target="_blank" rel="noopener noreferrer">All releases <ArrowUpRight size={17} /></a><a href="https://github.com/neubofy/Veto" className="btn" target="_blank" rel="noopener noreferrer">Source code <Code2 size={17} /></a></div></div></section>
      <footer className="veto-footer">
        <div className="veto-footer-grid">
          <div className="veto-footer-about"><Link href="/" className="veto-footer-brand"><img src="/icon.png" alt="" width="34" height="34" /><strong>Veto by Neubofy</strong></Link><p style={paragraphStyle}>A free, open-source Android recovery and anti-theft app built by Pawan Washudev at Neubofy. Based on and substantially modified from fmd-android by the fmd-foss team.</p><div className="veto-footer-links"><a href="https://github.com/neubofy/Veto" target="_blank" rel="noopener noreferrer">Veto repository</a><a href="https://github.com/neubofy/Veto/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">GPL-3.0 license</a><a href="https://neubofy.in" target="_blank" rel="noopener noreferrer">Neubofy website</a><a href="https://booking.neubofy.in" target="_blank" rel="noopener noreferrer">Book a 1:1 with me</a><Link href="/privacy">Privacy policy</Link><Link href="/terms">Terms</Link></div></div>
          <div><h3>Social & community</h3><div className="veto-footer-links">{socials.map((s) => <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}</div></div>
          <div><h3>Contact emails</h3><div className="veto-email-list">{emails.map((e) => <a key={e.address} href={'mailto:' + e.address}><span>{e.label}</span><strong>{e.address}</strong></a>)}</div></div>
          <aside className="veto-profile-card" aria-label="Developer profile"><img src="https://0.gravatar.com/avatar/f1b5ad3b6a5c5ff2617ea5477983f25a265036eee4f453f3c4806fb78c894494?s=256&d=initials" width="72" height="72" alt="Pawan Washudev" loading="lazy" /><strong>Pawan Washudev</strong><span>Founder, Neubofy</span><span>Patna, Bihar, India</span><a href="https://gravatar.com/pawanwashudevofficial?utm_source=email_signature" target="_blank" rel="noopener noreferrer">gravatar.com/pawanwashudevofficial <ArrowUpRight size={14} /></a></aside>
        </div>
        <div className="veto-footer-bottom"><span>© {new Date().getFullYear()} Veto · Maintained by Neubofy</span><span>Free and open source under GPL-3.0</span></div>
      </footer>
    </main>
  );
}
