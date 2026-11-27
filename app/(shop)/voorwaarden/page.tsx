import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage, LegalSection } from '@/components/legal/legal-page';
import { siteConfig } from '@/config/site';
import { formatPrice } from '@/lib/format';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Algemene voorwaarden' };

// TODO: definitieve voorwaarden laten opstellen of nakijken (bv. door een jurist of Unizo).
export default function TermsPage() {
  const { company, shipping, club } = siteConfig;
  return (
    <LegalPage title="Algemene voorwaarden">
      <LegalSection title="1. Wie zijn we?">
        <p>
          {siteConfig.name} is de webshop van {club.name}, uitgebaat door <strong>{company.legalName}</strong>, {company.address}.
          KBO-nummer {company.kbo}, btw {company.vat}. Contact: <a href={`mailto:${company.email}`}>{company.email}</a> of{' '}
          {company.phone}.
        </p>
      </LegalSection>

      <LegalSection title="2. Toepassing">
        <p>Deze voorwaarden gelden voor elke bestelling in de webshop. Door te bestellen ga je ermee akkoord.</p>
      </LegalSection>

      <LegalSection title="3. Prijzen">
        <p>
          Alle prijzen zijn in euro en inclusief 21% btw. Leden (abonnees) en personeel van de club zien automatisch hun eigen prijs
          zodra ze ingelogd zijn. Het klanttype wordt ingesteld door de club.
        </p>
      </LegalSection>

      <LegalSection title="4. Bestellen en betalen">
        <p>
          Je bestelling is definitief zodra de betaling met Bancontact of Wero geslaagd is. Je ontvangt een bevestiging met je
          bestelnummer.
        </p>
      </LegalSection>

      <LegalSection title="5. Afhalen en levering">
        <ul>
          <li>Afhalen in de club ({club.pickupAddress}) is gratis. We laten je weten wanneer je bestelling klaarligt.</li>
          <li>
            Verzending binnen België kost {formatPrice(shipping.flatRate)} en duurt meestal {shipping.deliveryTime}.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="6. Herroepingsrecht — 14 dagen bedenktijd">
        <p>
          Als consument heb je het recht om je aankoop binnen <strong>14 kalenderdagen</strong> na ontvangst (of afhaling) zonder
          opgave van reden te herroepen. Laat ons dit binnen die termijn ondubbelzinnig weten, bijvoorbeeld per e-mail.
        </p>
        <p>
          Breng het artikel daarna binnen 14 dagen terug naar de club of stuur het terug. De kosten voor het terugsturen zijn voor
          jou. We betalen het volledige bedrag, inclusief eventuele standaard verzendkosten, terug binnen 14 dagen na je melding —
          zodra we het artikel terug hebben.
        </p>
        <p>
          Artikels moeten ongedragen en in originele staat zijn. Om hygiënische redenen geldt het herroepingsrecht niet voor
          gebitsbeschermers waarvan de verzegeling verbroken is.
        </p>
      </LegalSection>

      <LegalSection title="7. Garantie">
        <p>Op alle producten geldt de wettelijke garantie van 2 jaar op gebreken die al bij levering aanwezig waren.</p>
      </LegalSection>

      <LegalSection title="8. Klachten">
        <p>
          Is er iets niet in orde? Neem <Link href={routes.contact}>contact</Link> met ons op — we zoeken samen een oplossing.
          Raken we er niet uit, dan kan je terecht bij de Consumentenombudsdienst.
        </p>
      </LegalSection>

      <LegalSection title="9. Toepasselijk recht">
        <p>Op deze voorwaarden is het Belgisch recht van toepassing.</p>
      </LegalSection>
    </LegalPage>
  );
}
