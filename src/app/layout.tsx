import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Analytics } from '@vercel/analytics/next';
import { Mona_Sans } from 'next/font/google';
import { links, site } from '../content';
import { siteJsonLd } from '../lib/jsonld';
import { SITE_URL } from '../lib/site-url';
import './globals.css';

const mona = Mona_Sans({ subsets: ['latin'], axes: ['wdth'], display: 'swap', variable: '--font-mona' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: site.title,
  description: site.description,
  authors: [{ name: site.name, url: SITE_URL }],
  alternates: { canonical: '/', types: { 'text/plain': '/llms.txt' } },
  robots: { index: true, follow: true, 'max-image-preview': 'large' },
  openGraph: {
    type: 'profile',
    firstName: 'Mikhail',
    lastName: 'Kolatau',
    username: links.github.handle,
    url: SITE_URL,
    siteName: site.name,
    title: site.title,
    description: site.description,
    locale: 'en',
  },
  twitter: { card: 'summary_large_image', title: site.title, description: site.description },
};

export const viewport: Viewport = { themeColor: '#070d1f', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={mona.variable} data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd()).replace(/</g, '\\u003c') }} />
        <Analytics />
      </body>
    </html>
  );
}
