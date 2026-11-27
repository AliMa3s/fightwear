import { Barlow_Condensed, Inter } from 'next/font/google';

/**
 * Clean, readable body font. Not preloaded: the metric-matched fallback renders
 * instantly, and the hero photo gets the bandwidth first on slow mobile networks.
 */
export const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
  preload: false,
});

/** Bold condensed display font for headings. */
export const barlow = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-barlow',
  display: 'swap',
});

/** Italic cut used for the wordmark and a few accents. */
export const barlowItalic = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['800'],
  style: ['italic'],
  variable: '--font-barlow-italic',
  display: 'swap',
});
