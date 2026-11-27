import type { Metadata, Viewport } from 'next';
import type { CSSProperties, ReactNode } from 'react';
import { AppProviders } from '@/components/providers/app-providers';
import { siteConfig } from '@/config/site';
import { themeInitScript } from '@/lib/theme';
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
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: siteConfig.backgroundColorLight },
    { media: '(prefers-color-scheme: dark)', color: siteConfig.backgroundColor },
  ],
  colorScheme: 'dark light',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // data-theme is set by the inline script before the first paint (light/dark mode).
    <html
      lang="nl-BE"
      suppressHydrationWarning
      className={`${inter.variable} ${barlow.variable} ${barlowItalic.variable}`}
      style={{ '--accent': siteConfig.accentColor, '--accent-fg': siteConfig.accentForeground } as CSSProperties}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
