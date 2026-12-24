import Script from "next/script";
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';
import SmoothScroll from './SmoothScroll';

const inter = Inter({ subsets: ['latin'] });

const siteName = 'Veto';
const siteDescription =
  'Free, open-source Android phone recovery and anti-theft app. Locate, lock, ring and secure your phone remotely through a web dashboard, SMS or messaging-app replies.';

export const metadata: Metadata = {
  metadataBase: new URL('https://veto.neubofy.in'),
  title: 'Veto — Open-Source Android Phone Recovery & Anti-Theft',
  description: siteDescription,
  applicationName: siteName,
  category: 'technology',
  creator: 'Neubofy',
  publisher: 'Neubofy',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    url: 'https://veto.neubofy.in',
    siteName,
    title: 'Veto — Open-Source Android Phone Recovery & Anti-Theft',
    description: siteDescription,
    locale: 'en_US',
    images: [{ url: '/icon.png', alt: 'Veto Android recovery app' }],
  },
  twitter: {
    card: 'summary',
    title: 'Veto — Open-Source Android Phone Recovery & Anti-Theft',
    description: siteDescription,
    images: ['/icon.png'],
  },
  icons: {
    icon: '/icon.png',
    apple: '/icon.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <SmoothScroll>
          {children}
          <Analytics />
        </SmoothScroll>
        <Script
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon={'{"token":"6932694c20354e3caac6fdb46c307ec0"}'}
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
