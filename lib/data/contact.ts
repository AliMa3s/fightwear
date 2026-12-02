/**
 * Contact page content and the pickup point, edited in Beheer → Contact.
 * Demo implementation on localStorage; until someone saves, the defaults below are used.
 */
import { siteConfig } from '@/config/site';
import type { ContactBlock, ContactBlockType, ContactInfo } from '@/lib/types';
import { randomId } from '@/lib/utils';
import { notify } from './events';
import { KEYS, readJSON, removeKey, writeJSON } from './storage';

export const CONTACT_BLOCK_TYPES: ContactBlockType[] = ['email', 'phone', 'whatsapp', 'address', 'hours', 'link', 'text', 'pickup'];

export const DEFAULT_CONTACT: ContactInfo = {
  intro: 'Vragen over een bestelling, een maat of een retour? We helpen je graag.',
  blocks: [
    { id: 'email', type: 'email', label: 'E-mail', value: siteConfig.company.email },
    { id: 'phone', type: 'phone', label: 'Telefoon', value: siteConfig.company.phone },
    { id: 'pickup', type: 'pickup', label: 'Afhaalpunt', value: '' },
  ],
  note: '',
  pickupAddress: siteConfig.pickup.address,
  pickupHours: siteConfig.pickup.hours,
  showCompany: true,
};

export async function getContact(): Promise<ContactInfo> {
  const stored = readJSON<Partial<ContactInfo> | null>(KEYS.contact, null);
  return stored ? { ...DEFAULT_CONTACT, ...stored } : DEFAULT_CONTACT;
}

export async function saveContact(contact: ContactInfo): Promise<void> {
  const clean: ContactInfo = {
    ...contact,
    intro: contact.intro.trim(),
    note: contact.note.trim(),
    pickupAddress: contact.pickupAddress.trim() || DEFAULT_CONTACT.pickupAddress,
    pickupHours: contact.pickupHours.trim(),
    blocks: contact.blocks
      .map((block) => ({ ...block, label: block.label.trim(), value: block.value.trim() }))
      .filter((block) => block.type === 'pickup' || block.value),
  };
  writeJSON(KEYS.contact, clean);
  notify('contact');
}

export async function resetContact(): Promise<void> {
  removeKey(KEYS.contact);
  notify('contact');
}

export function newContactBlock(type: ContactBlockType, label: string): ContactBlock {
  return { id: randomId('contact-', 6), type, label, value: '' };
}

/** Where a block links to (mail, phone, WhatsApp, website), or null for plain text. */
export function contactHref(block: ContactBlock): string | null {
  const value = block.value.trim();
  if (!value) return null;
  switch (block.type) {
    case 'email':
      return `mailto:${value}`;
    case 'phone':
      return `tel:${value.replace(/[^\d+]/g, '')}`;
    case 'whatsapp': {
      const digits = value.replace(/\D/g, '').replace(/^00/, '');
      return digits ? `https://wa.me/${digits.startsWith('0') ? `32${digits.slice(1)}` : digits}` : null;
    }
    case 'link':
      return /^https?:\/\//i.test(value) ? value : `https://${value}`;
    case 'address':
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(value)}`;
    default:
      return null;
  }
}
