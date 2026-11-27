import type { Metadata } from 'next';
import { LegalPage, LegalSection } from '@/components/legal/legal-page';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = { title: 'Privacybeleid' };

// TODO: definitief privacybeleid opstellen (AVG/GDPR) zodra de echte backend en betaalprovider gekozen zijn.
export default function PrivacyPage() {
  const { company } = siteConfig;
  return (
    <LegalPage title="Privacybeleid">
      <LegalSection title="Wie verwerkt je gegevens?">
        <p>
          <strong>{company.legalName}</strong>, {company.address} (KBO {company.kbo}) is verantwoordelijk voor de verwerking van je
          persoonsgegevens in deze webshop. Vragen? Mail naar <a href={`mailto:${company.email}`}>{company.email}</a>.
        </p>
      </LegalSection>

      <LegalSection title="Welke gegevens?">
        <ul>
          <li>Naam, e-mailadres en (optioneel) telefoonnummer</li>
          <li>Optioneel: de naam van je kind of trainingsgroep</li>
          <li>Je bestellingen en, bij verzending, je leveradres</li>
          <li>Je klanttype (klant, lid of personeel) om de juiste prijs te tonen</li>
        </ul>
      </LegalSection>

      <LegalSection title="Waarom?">
        <p>
          Om je bestelling te verwerken en te leveren, om je de juiste ledenprijs te tonen en om aan onze wettelijke (boekhoudkundige)
          verplichtingen te voldoen. We sturen geen reclame zonder je toestemming.
        </p>
      </LegalSection>

      <LegalSection title="Met wie delen we ze?">
        <p>
          Enkel met partijen die we nodig hebben: de betaalprovider, de verzendpartner en onze hostingpartner. Gegevens worden
          bewaard binnen de Europese Unie.
        </p>
      </LegalSection>

      <LegalSection title="Hoe lang?">
        <p>
          Zolang je account bestaat. Factuur- en bestelgegevens bewaren we zo lang de wet dat vraagt. Je kan je account altijd laten
          verwijderen.
        </p>
      </LegalSection>

      <LegalSection title="Jouw rechten">
        <p>
          Je mag je gegevens inkijken, laten verbeteren of laten wissen, en je kan bezwaar maken. Ben je niet tevreden over hoe we met
          je gegevens omgaan, dan kan je een klacht indienen bij de Gegevensbeschermingsautoriteit.
        </p>
      </LegalSection>

      <LegalSection title="Cookies en opslag">
        <p>
          We gebruiken geen tracking- of advertentiecookies. In dit prototype worden alle gegevens enkel in je eigen browser bewaard
          (localStorage en IndexedDB) en nergens naartoe gestuurd.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
