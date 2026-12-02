/**
 * Central brand & shop configuration.
 * Change the name, wordmark, tagline or accent color here — the whole site follows.
 */

/** Link to the club website for schedules, classes and memberships. */
export const FIGHT_ACADEMY_URL =
  process.env.NEXT_PUBLIC_FIGHT_ACADEMY_URL || 'https://www.fightacademydeinze.be';

export const siteConfig = {
  name: 'Fightwear',
  /** Text-based wordmark: rendered as one word, "FIGHT" + "WEAR" (accent color), in the display font. */
  logoText: { primary: 'FIGHT', secondary: 'WEAR' },
  tagline: 'Klaar voor de ring.',
  description:
    'De clubshop van Fight Academy Deinze: handschoenen, kledij, bescherming en accessoires voor kickboksen, boksen en Muay Thai.',

  /** One strong accent color on a near-black base. */
  accentColor: '#FF4D1A',
  /** Text color used on top of the accent color (keep it dark for contrast). */
  accentForeground: '#0B0B0C',
  /** Page background in dark and light mode (also used for the browser bar color). */
  backgroundColor: '#0B0B0C',
  backgroundColorLight: '#F5F5F2',

  locale: 'nl-BE',
  currency: 'EUR',
  /** Prices are entered and shown including VAT. */
  vatRate: 0.21,

  club: {
    name: 'Fight Academy Deinze',
    parent: 'Fast Fitness',
    url: FIGHT_ACADEMY_URL,
    // TODO: definitief afhaaladres en openingsuren van de club invullen.
    pickupAddress: 'Voorbeeldstraat 1, 9800 Deinze',
    pickupHours: 'Tijdens de lesuren aan de balie',
  },

  shipping: {
    /** Flat shipping cost in cents. */
    flatRate: 695,
    carrier: 'bpost',
    deliveryTime: '2 à 3 werkdagen',
  },

  // TODO: echte bedrijfsgegevens invullen voor livegang.
  company: {
    legalName: 'Fast Fitness BV',
    address: 'Voorbeeldstraat 1, 9800 Deinze',
    kbo: '0000.000.000',
    vat: 'BE 0000.000.000',
    email: 'shop@voorbeeld.be',
    phone: '+32 9 000 00 00',
  },
} as const;

export type SiteConfig = typeof siteConfig;
