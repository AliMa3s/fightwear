import { SEED_PRODUCT_IDS } from '@/data/seed';
import type { CategoryId } from './types';

/** All internal URLs in one place (with trailing slashes for static hosting). */
export const routes = {
  home: '/',
  shop: (params: { categorie?: CategoryId | null; q?: string | null } = {}) => {
    const search = new URLSearchParams();
    if (params.categorie) search.set('categorie', params.categorie);
    if (params.q) search.set('q', params.q);
    const query = search.toString();
    return `/shop/${query ? `?${query}` : ''}`;
  },
  /** Seed products have pre-rendered pages; products added in the admin use the query page. */
  product: (id: string) =>
    SEED_PRODUCT_IDS.has(id) ? `/product/${encodeURIComponent(id)}/` : `/product/?id=${encodeURIComponent(id)}`,
  cart: '/winkelmandje/',
  checkout: '/afrekenen/',
  payment: (paymentId: string) => `/betalen/?id=${encodeURIComponent(paymentId)}`,
  orderConfirmation: (orderId: string) => `/bestelling/?id=${encodeURIComponent(orderId)}`,
  orderFailed: (status: 'failed' | 'canceled' | 'expired') => `/bestelling/mislukt/?status=${status}`,
  login: (redirectTo?: string) =>
    `/inloggen/${redirectTo ? `?terug=${encodeURIComponent(redirectTo)}` : ''}`,
  register: (redirectTo?: string) =>
    `/registreren/${redirectTo ? `?terug=${encodeURIComponent(redirectTo)}` : ''}`,
  account: '/account/',
  terms: '/voorwaarden/',
  privacy: '/privacy/',
  contact: '/contact/',
  admin: {
    home: '/admin/',
    products: '/admin/producten/',
    newProduct: '/admin/producten/nieuw/',
    editProduct: (id: string) => `/admin/producten/bewerken/?id=${encodeURIComponent(id)}`,
    orders: '/admin/bestellingen/',
    order: (id: string) => `/admin/bestellingen/detail/?id=${encodeURIComponent(id)}`,
    customers: '/admin/klanten/',
    sizeTables: '/admin/maattabellen/',
    contact: '/admin/contact/',
  },
} as const;
