import type { Metadata } from 'next';
import LandingPageClient from './LandingPageClient';

export const metadata: Metadata = {
  title: 'Veto — Open-Source Android Phone Recovery & Anti-Theft',
  description:
    'Free, open-source Android phone recovery and anti-theft app. Locate, lock, ring and secure your phone remotely through a web dashboard, SMS or messaging-app replies.',
  alternates: {
    canonical: '/',
  },
};

export default function HomePage() {
  return <LandingPageClient />;
}
