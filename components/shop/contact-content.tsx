'use client';

import type { ComponentType } from 'react';
import { ClockIcon, ExternalIcon, InfoIcon, MailIcon, PhoneIcon, PinIcon, StoreIcon } from '@/components/ui/icons';
import { siteConfig } from '@/config/site';
import { contactHref } from '@/lib/data/contact';
import { useContactInfo } from '@/lib/hooks/use-data';
import type { ContactBlockType } from '@/lib/types';

export const CONTACT_ICONS: Record<ContactBlockType, ComponentType<{ size?: number; className?: string }>> = {
  email: MailIcon,
  phone: PhoneIcon,
  whatsapp: PhoneIcon,
  address: PinIcon,
  hours: ClockIcon,
  link: ExternalIcon,
  text: InfoIcon,
  pickup: StoreIcon,
};

function Paragraphs({ text }: { text: string }) {
  const paragraphs = text.split(/\n{2,}/).filter((p) => p.trim());
  if (!paragraphs.length) return null;
  return (
    <div>
      {paragraphs.map((p, i) => (
        <p key={i} className="whitespace-pre-line">
          {p.trim()}
        </p>
      ))}
    </div>
  );
}

/** Contact page body; Jan edits it in Beheer → Contact. */
export function ContactContent() {
  const { contact } = useContactInfo();
  const { company } = siteConfig;
  return (
    <>
      <Paragraphs text={contact.intro} />
      {contact.blocks.length > 0 && (
        <ul className="!mt-0 grid list-none gap-3 !pl-0 sm:grid-cols-2 [&>li]:!mt-0">
          {contact.blocks.map((block) => {
            const Icon = CONTACT_ICONS[block.type];
            const href = contactHref(block);
            const external = href?.startsWith('http');
            return (
              <li key={block.id} className="flex items-start gap-3 rounded-xl border border-ink-800 bg-ink-900 p-4">
                <Icon size={22} className="mt-0.5 shrink-0 text-accent-ink" />
                <div className="min-w-0">
                  {block.label && <p className="text-sm text-ink-400">{block.label}</p>}
                  {block.type === 'pickup' ? (
                    <>
                      <p className="text-ink-100">{contact.pickupAddress}</p>
                      {contact.pickupHours && <p className="text-sm text-ink-300">{contact.pickupHours}</p>}
                    </>
                  ) : href ? (
                    <a
                      href={href}
                      className="break-words"
                      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    >
                      {block.value}
                    </a>
                  ) : (
                    <p className="whitespace-pre-line break-words text-ink-100">{block.value}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Paragraphs text={contact.note} />
      {contact.showCompany && (
        <p className="text-sm text-ink-500">
          {company.legalName} · {company.address} · KBO {company.kbo} · btw {company.vat}
        </p>
      )}
    </>
  );
}

/** The pickup address for server-rendered parts (footer); follows Beheer → Contact. */
export function PickupAddress() {
  const { contact } = useContactInfo();
  return <>{contact.pickupAddress}</>;
}
