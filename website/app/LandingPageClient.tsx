'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { auth } from '@/lib/firebaseClient';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { accountManager } from '@/lib/accountManager';
import { getAccountFirebase } from '@/lib/firebaseMultiAuth';
import { motion } from 'framer-motion';
import { ArrowUpRight, BellRing, Camera, Github, LockKeyhole, MapPin, MessageSquare, Radio, ShieldCheck, Smartphone } from 'lucide-react';

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: 'Neubofy',
      url: 'https://neubofy.in',
      sameAs: ['https://github.com/neubofy'],
    },
    {
      '@type': 'SoftwareApplication',
      name: 'Veto',
      applicationCategory: 'SecurityApplication',
      operatingSystem: 'Android 7.0 or later',
      description:
        'Veto is a free, open-source Android recovery and anti-theft app for remote location, device locking, alarms, Theft Mode and private media capture. Commands can be sent through a web dashboard, SMS or messaging-app notification replies.',
      url: 'https://veto.neubofy.in',
      downloadUrl: 'https://github.com/neubofy/Veto/releases',
      license: 'https://github.com/neubofy/Veto/blob/main/LICENSE',
      isAccessibleForFree: true,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      author: {
        '@type': 'Organization',
        name: 'Neubofy',
        url: 'https://neubofy.in',
      },
      featureList: [
        'On-demand Android phone location',
        'Remote device locking and siren',
        'Automatic Theft Mode',
        'Remote commands through web dashboard, SMS and messaging-app notification replies',
        'Photo, audio and video capture saved to the owner’s Google Drive',
      ],
    },
    {
      '@type': 'WebSite',
      name: 'Veto',
      url: 'https://veto.neubofy.in',
      publisher: {
        '@type': 'Organization',
        name: 'Neubofy',
        url: 'https://neubofy.in',
      },
    },
  ],
};

const cardStyle = {
  background: 'var(--glass-bg)',
  border: '1px solid var(--glass-border)',
  borderRadius: '18px',
  padding: '1.6rem',
  minWidth: 0,
};

const sectionStyle = {
  width: '100%',
  maxWidth: '1080px',
  margin: '0 auto',
  padding: '4.5rem 1.5rem',
};

export default function LandingPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [downloads, setDownloads] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/downloads')
      .then((response) => response.json())
      .then((data) => {
        if (typeof data.downloads === 'number') setDownloads(data.downloads);
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    let unsubscribe: () => void = () => undefined;
    const activeUid =
      accountManager.getActiveAccountUid() || accountManager.getStoredAccounts()[0]?.uid;
    const activeAuth = activeUid ? getAccountFirebase(activeUid).auth : auth;

    if (!activeAuth) {
      const timer = setTimeout(() => setLoadingAuth(false), 0);
      return () => clearTimeout(timer);
    }

    unsubscribe = onAuthStateChanged(activeAuth, (currentUser) => {
      setUser(currentUser);
      setLoadingAuth(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    const activeUid =
      accountManager.getActiveAccountUid() || accountManager.getStoredAccounts()[0]?.uid;

    if (activeUid) {
      try {
        const { auth: accountAuth } = getAccountFirebase(activeUid);
        if (accountAuth) await signOut(accountAuth);
      } catch {
        // Continue clearing the local account selection.
      }
      accountManager.removeAccount(activeUid);
    }

    if (auth) await signOut(auth);
    setUser(null);
  };

  const dashboardAction = loadingAuth ? (
    <span className="btn btn-primary" aria-hidden="true" style={{ padding: '0.9rem 1.35rem', opacity: 0.65 }}>
      Opening dashboard…
    </span>
  ) : user ? (
    <Link href="/dashboard" className="btn btn-primary" style={{ padding: '0.9rem 1.35rem' }}>
      Open dashboard <ArrowUpRight size={17} />
    </Link>
  ) : (
    <Link href="/login" className="btn btn-primary" style={{ padding: '0.9rem 1.35rem' }}>
      Open dashboard <ArrowUpRight size={17} />
    </Link>
  );

  return (
    <main style={{ minHeight: '100vh', color: 'var(--text-primary)' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <nav
        aria-label="Main navigation"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 100,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          flexWrap: 'wrap',
          padding: '0.9rem max(1.25rem, calc((100vw - 1080px) / 2))',
          borderBottom: '1px solid var(--border-light)',
          background: 'var(--nav-bg)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <Link href="/" aria-label="Veto home" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.7rem' }}>
          <img src="/icon.png" width="34" height="34" alt="" style={{ borderRadius: '9px' }} />
          <span style={{ fontSize: '1.45rem', fontWeight: 850, letterSpacing: '-0.04em', color: 'var(--text-primary)' }}>
            VETO
          </span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', flexWrap: 'wrap' }}>
          <a className="nav-link" href="#capabilities">What it does</a>
          <a className="nav-link" href="#how-it-works">How it works</a>
          <a className="nav-link" href="#privacy">Privacy</a>
          <Link className="nav-link" href="/privacy">Privacy policy</Link>
          <Link className="nav-link" href="/terms">Terms</Link>
          {user ? (
            <>
              <Link className="btn btn-primary" href="/dashboard" style={{ padding: '0.55rem 1rem' }}>
                Dashboard
              </Link>
              <button className="btn btn-danger" onClick={handleLogout} type="button" style={{ padding: '0.55rem 1rem' }}>
                Sign out
              </button>
            </>
          ) : (
            <Link className="btn btn-primary" href="/login" style={{ padding: '0.55rem 1rem' }}>
              Sign in
            </Link>
          )}
        </div>
      </nav>

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
        style={{
          ...sectionStyle,
          maxWidth: '1080px',
          minHeight: '570px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start',
          paddingTop: '6rem',
          paddingBottom: '5rem',
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#58a6ff', fontSize: '0.88rem', fontWeight: 700, marginBottom: '1.3rem' }}>
          <ShieldCheck size={18} /> Free and open-source Android recovery
        </div>
        <h1 style={{ maxWidth: '850px', fontSize: 'clamp(2.6rem, 6.5vw, 5rem)', lineHeight: 1.04, letterSpacing: '-0.055em', fontWeight: 850, marginBottom: '1.4rem' }}>
          Find your phone. Take back control.
        </h1>
        <p style={{ maxWidth: '760px', color: 'var(--text-secondary)', fontSize: 'clamp(1.05rem, 2vw, 1.25rem)', lineHeight: 1.75, marginBottom: '2rem' }}>
          Veto is a free, open-source Android recovery and anti-theft app. Locate, lock, ring and secure your phone remotely through a web dashboard, SMS or messaging-app replies. It stays dormant between commands instead of continuously polling your location.
        </p>
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.85rem' }}>
          {dashboardAction}
          <a className="btn" href="/api/latest-apk" style={{ padding: '0.9rem 1.35rem' }}>
            Download Android app <ArrowUpRight size={17} />
          </a>
          <a
            className="btn"
            href="https://github.com/neubofy/Veto"
            target="_blank"
            rel="noopener noreferrer"
            style={{ padding: '0.9rem 1.35rem' }}
          >
            <Github size={17} /> View source
          </a>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.6, marginTop: '1.5rem' }}>
          Android 7.0+ · GPL-3.0 · No ads · Built by Neubofy
          {downloads !== null ? ` · ${downloads.toLocaleString()} downloads` : ''}
        </p>
      </motion.section>

      <section id="capabilities" style={{ borderTop: '1px solid var(--border-light)', borderBottom: '1px solid var(--border-light)', background: 'var(--overlay-bg)' }}>
        <div style={sectionStyle}>
          <div style={{ maxWidth: '720px', marginBottom: '2rem' }}>
            <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', letterSpacing: '-0.035em', marginBottom: '0.8rem' }}>
              Recovery tools for the moments that matter.
            </h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75 }}>
              Veto is designed for a lost phone, a suspected theft or a device you need to locate nearby. Send a command when you need it; the phone responds using the permissions and connection methods you have configured.
            </p>
          </div>

          <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '1rem' }}>
            <article style={cardStyle}>
              <MapPin size={25} color="#58a6ff" />
              <h3 style={{ margin: '1rem 0 0.55rem', fontSize: '1.12rem' }}>Locate and recover</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65, fontSize: '0.94rem' }}>
                Request the device’s current location and open its coordinates in Google Maps. Use the ring and flashlight commands when the phone may be close by.
              </p>
            </article>
            <article style={cardStyle}>
              <BellRing size={25} color="#58a6ff" />
              <h3 style={{ margin: '1rem 0 0.55rem', fontSize: '1.12rem' }}>Respond to suspected theft</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65, fontSize: '0.94rem' }}>
                Theft Mode combines location, a loud alarm and device-security actions. It can also respond automatically to configured events such as SIM removal.
              </p>
            </article>
            <article style={cardStyle}>
              <Camera size={25} color="#58a6ff" />
              <h3 style={{ margin: '1rem 0 0.55rem', fontSize: '1.12rem' }}>Keep recovery media private</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65, fontSize: '0.94rem' }}>
                Request photo, audio or video capture and save the resulting files directly to your own linked Google Drive account.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section id="how-it-works" style={sectionStyle}>
        <div style={{ maxWidth: '720px', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', letterSpacing: '-0.035em', marginBottom: '0.8rem' }}>
            One app. More than one way to reach it.
          </h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75 }}>
            A lost phone should not leave you dependent on a single connection. Veto supports three remote command routes, plus an in-app sandbox for testing commands and permissions before you need them.
          </p>
        </div>

        <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '1rem' }}>
          <article style={cardStyle}>
            <Smartphone size={24} color="#58a6ff" />
            <h3 style={{ margin: '0.9rem 0 0.5rem', fontSize: '1.08rem' }}>Web dashboard</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65, fontSize: '0.93rem' }}>
              Send remote commands and review location, device information and recovery media from the Veto dashboard.
            </p>
          </article>
          <article style={cardStyle}>
            <MessageSquare size={24} color="#58a6ff" />
            <h3 style={{ margin: '0.9rem 0 0.5rem', fontSize: '1.08rem' }}>SMS commands</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65, fontSize: '0.93rem' }}>
              Send commands by SMS when mobile data or Wi-Fi is unavailable. Authentication and allowed contacts are controlled by your settings.
            </p>
          </article>
          <article style={cardStyle}>
            <Radio size={24} color="#58a6ff" />
            <h3 style={{ margin: '0.9rem 0 0.5rem', fontSize: '1.08rem' }}>Messaging-app replies</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.65, fontSize: '0.93rem' }}>
              Use supported notification-reply workflows from messaging apps such as WhatsApp, Telegram, Signal or Matrix.
            </p>
          </article>
        </div>
      </section>

      <section id="privacy" style={{ background: 'var(--overlay-bg)', borderTop: '1px solid var(--border-light)', borderBottom: '1px solid var(--border-light)' }}>
        <div style={{ ...sectionStyle, display: 'grid', gridTemplateColumns: 'minmax(0, 1.1fr) minmax(260px, 0.9fr)', gap: '2.5rem', alignItems: 'center' }}>
          <div>
            <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', letterSpacing: '-0.035em', marginBottom: '0.9rem' }}>
              Designed to stay quiet until needed.
            </h2>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: '1rem' }}>
              Veto does not continuously poll GPS for a live location feed. It waits for a command or configured security event, helping avoid the battery cost of constant location checks.
            </p>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>
              The web command channel uses PIN-derived end-to-end encryption. Recovery photos, audio and video are sent to your own Google Drive rather than stored in a Veto media library. Veto is free, open source under GPL-3.0 and contains no advertising network.
            </p>
          </div>
          <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
              <LockKeyhole size={21} color="#58a6ff" />
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>Encrypted web commands</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>AES-256-GCM encryption with keys derived from your PIN.</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
              <ShieldCheck size={21} color="#58a6ff" />
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>No ads or constant GPS polling</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>Commands and configured events, not a continuous location feed.</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
              <Camera size={21} color="#58a6ff" />
              <div>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>Your Google Drive</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>Recovery media is uploaded to your linked Drive account.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section style={sectionStyle}>
        <div style={{ maxWidth: '760px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', letterSpacing: '-0.035em', marginBottom: '0.85rem' }}>
            Ready before your phone goes missing.
          </h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.75, marginBottom: '1.5rem' }}>
            Install Veto, complete the permission setup and test the commands on your own device. Some functions depend on Android version, device permissions and manufacturer restrictions. A strong screen lock is still essential; Veto complements Google Find Hub rather than replacing it.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0.8rem' }}>
            <a className="btn btn-primary" href="/api/latest-apk" style={{ padding: '0.85rem 1.25rem' }}>Download Veto <ArrowUpRight size={17} /></a>
            <a className="btn" href="https://github.com/neubofy/Veto/releases" target="_blank" rel="noopener noreferrer" style={{ padding: '0.85rem 1.25rem' }}>Release notes <ArrowUpRight size={17} /></a>
          </div>
        </div>
      </section>

      <footer style={{ borderTop: '1px solid var(--border-light)', padding: '2.5rem 1.5rem', color: 'var(--text-secondary)' }}>
        <div style={{ maxWidth: '1080px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ maxWidth: '460px' }}>
            <strong style={{ display: 'block', color: 'var(--text-primary)', fontSize: '1.1rem', marginBottom: '0.4rem' }}>Veto by Neubofy</strong>
            <p style={{ lineHeight: 1.6, fontSize: '0.9rem' }}>Open-source Android recovery and anti-theft software, maintained by Neubofy.</p>
            <a href="mailto:support@neubofy.in" style={{ display: 'inline-block', marginTop: '0.55rem', color: '#58a6ff' }}>support@neubofy.in</a>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', fontSize: '0.9rem' }}>
            <a className="nav-link" href="https://github.com/neubofy/Veto" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a className="nav-link" href="https://neubofy.in" target="_blank" rel="noopener noreferrer">Neubofy</a>
            <Link className="nav-link" href="/privacy">Privacy</Link>
            <Link className="nav-link" href="/terms">Terms</Link>
          </div>
        </div>
        <p style={{ maxWidth: '1080px', margin: '1.8rem auto 0', fontSize: '0.82rem' }}>© {new Date().getFullYear()} Neubofy · Veto is licensed under GPL-3.0.</p>
      </footer>
    </main>
  );
}
