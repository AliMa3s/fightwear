import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';

/** One run of the words, each followed by a slanted "spark" like in the logo. */
function Words({ outline }: { outline?: boolean }) {
  return (
    <>
      {t.marquee.map((word) => (
        <span key={word} className="flex shrink-0 items-center gap-[0.45em] pr-[0.45em]">
          <span className={cn(outline && 'text-transparent [-webkit-text-stroke:1.5px_var(--ink-200)]')}>{word}</span>
          <span className={cn('h-[0.3em] w-[0.85em] -skew-x-[24deg]', outline ? 'bg-accent' : 'bg-accent-fg')} />
        </span>
      ))}
    </>
  );
}

function Band({ outline, reverse, className }: { outline?: boolean; reverse?: boolean; className?: string }) {
  return (
    // Wider than the screen so the slanted ends never show. The outline band is always dark.
    <div data-theme={outline ? 'dark' : undefined} className={cn('-mx-[8vw] py-2.5 sm:py-3.5', className)}>
      {/* band-left / band-right: an extra sideways push while scrolling past. */}
      <div className={reverse ? 'band-right' : 'band-left'}>
        {/* Four runs; the loop moves by half, so it is seamless on any screen width. */}
        <div className="marquee-track" data-direction={reverse ? 'reverse' : undefined}>
          {[0, 1, 2, 3].map((run) => (
            <Words key={run} outline={outline} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Two slanted, moving text bands between the home sections (decorative only). */
export function Marquee() {
  return (
    <div
      aria-hidden="true"
      className="marquee relative overflow-clip py-[max(2.5rem,3.4vw)] font-[family-name:var(--font-display-italic)] text-[clamp(2rem,6.5vw,4rem)] font-extrabold uppercase italic leading-none"
    >
      {/* Hairline edges keep the dark band visible on the dark theme too. */}
      <Band outline reverse className="rotate-[2.5deg] border-y border-ink-50/10 bg-ink-950" />
      <Band className="relative -mt-[0.85em] -rotate-2 bg-accent text-accent-fg shadow-[0_18px_40px_-18px_rgb(0_0_0/0.45)]" />
    </div>
  );
}
