import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal/legal-page';
import { ContactContent } from '@/components/shop/contact-content';
import { t } from '@/lib/i18n';

export const metadata: Metadata = { title: 'Contact' };

/** Content is edited in Beheer → Contact. */
export default function ContactPage() {
  return (
    <LegalPage title={t.legal.contactTitle} draft={false}>
      <ContactContent />
    </LegalPage>
  );
}
