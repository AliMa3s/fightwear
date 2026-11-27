import type { Metadata } from 'next';
import Link from 'next/link';
import { Logo } from '@/components/logo';
import { ButtonLink } from '@/components/ui/button';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';

export const metadata: Metadata = { title: 'Pagina niet gevonden' };

export default function NotFound() {
  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden">
      <div aria-hidden="true" className="absolute -right-40 top-1/3 -z-10 h-6 w-[80vw] -skew-x-[30deg] bg-accent/80" />
      <div aria-hidden="true" className="absolute -right-24 top-[calc(33%+2.5rem)] -z-10 h-2 w-[55vw] -skew-x-[30deg] bg-accent/40" />
      <header className="wrap flex h-[var(--header-h)] items-center">
        <Link href={routes.home} className="flex min-h-11 items-center">
          <Logo />
        </Link>
      </header>
      <main className="wrap flex flex-1 flex-col justify-center pb-24">
        <p className="heading text-[clamp(7rem,30vw,16rem)] leading-[0.8] text-ink-800">404</p>
        <h1 className="heading mt-4 text-5xl text-ink-50 sm:text-6xl">{t.notFound.title}</h1>
        <p className="mt-4 max-w-md text-[17px] leading-relaxed text-ink-400">{t.notFound.text}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={routes.shop()} size="lg">
            {t.notFound.cta}
          </ButtonLink>
          <ButtonLink href={routes.home} size="lg" variant="outline">
            {t.notFound.home}
          </ButtonLink>
        </div>
      </main>
    </div>
  );
}
