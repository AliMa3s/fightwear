import type { Metadata, Viewport } from 'next';
import type { CSSProperties, ReactNode } from 'react';
import { AppProviders } from '@/components/providers/app-providers';
import { siteConfig } from '@/config/site';
import { barlow, barlowItalic, inter } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name} — clubshop van ${siteConfig.club.name}`,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  // This is a demo with fake data: keep it out of search engines.
  robots: { index: false, follow: false },
  openGraph: {
    title: siteConfig.name,
    description: siteConfig.description,
    locale: 'nl_BE',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: siteConfig.backgroundColor,
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="nl-BE"
      className={`${inter.variable} ${barlow.variable} ${barlowItalic.variable}`}
      style={{ '--accent': siteConfig.accentColor, '--accent-fg': siteConfig.accentForeground } as CSSProperties}
    >
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
