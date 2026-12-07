import { ExternalLink, HardDrive, ShieldCheck, WifiOff } from 'lucide-react';
import { Kbd } from '../components/ui/kbd';

const CLINICAL_SOURCES = [
  {
    module: 'Shelf Algorithms',
    foundation:
      'Weighted to the NBME Surgery Shelf content outline with sequential next-best-step reasoning and distractor rationales.',
  },
  {
    module: 'Pre-Scrub & OR Survival',
    foundation:
      'Standard operative anatomy, SAGES Critical View of Safety principles, and foundational surgical references (Sabiston, Zollinger, Surgical Recall).',
  },
  {
    module: 'SICU & Vascular Rounds',
    foundation:
      'ATLS hemorrhagic shock classes, Brain Injury Guidelines (BIG 1–3), ARDSNet lung-protective ventilation, SVS WIfI, and Rutherford Acute Limb Ischemia criteria.',
  },
] as const;

const PRIVACY_SPECS = [
  {
    icon: ShieldCheck,
    title: 'Strictly Zero-PHI',
    detail:
      'Never enter or store patient identifiers. Interactive rounding and pulse templates copy to clipboard locally and reset cleanly.',
  },
  {
    icon: HardDrive,
    title: 'Local-First Storage',
    detail:
      'Study progress and spaced-repetition state stay on-device by default, with optional Google sign-in strictly for cross-device sync.',
  },
  {
    icon: WifiOff,
    title: 'Offline-Ready PWA',
    detail:
      'Core cases, calculators, and reference tables are cached via Service Worker for OR basements and hospital dead zones.',
  },
] as const;

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-2xl pb-16">
      {/* 1. Header & Clinical Scope */}
      <header className="pb-6">
        <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
          CLINICAL SPECIFICATION · OFFLINE-FIRST PWA
        </div>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
          SurgShelf &amp; OR Prep
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
          A free, open-source, offline-capable study and ward reference built to unify NBME Surgery
          Shelf decision algorithms, pre-scrub operative briefings, and bedside ICU and vascular
          references in a single fast interface—without paywalls, clutter, or hospital dead-zone
          lag.
        </p>
      </header>

      {/* 2. Clinical Sources & Methodology */}
      <section
        aria-labelledby="about-sources-heading"
        className="border-t border-[#E4E4E7] py-6 dark:border-[#27272A]"
      >
        <h2
          id="about-sources-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]"
        >
          Clinical Sources &amp; Methodology
        </h2>

        <dl className="mt-4 divide-y divide-[#E4E4E7] rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#111113]">
          {CLINICAL_SOURCES.map((row) => (
            <div
              key={row.module}
              className="grid gap-1.5 px-4 py-3.5 sm:grid-cols-[176px_1fr] sm:gap-4"
            >
              <dt className="text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                {row.module}
              </dt>
              <dd className="text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                {row.foundation}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 3. Zero-PHI & Privacy Architecture */}
      <section
        aria-labelledby="about-privacy-heading"
        className="border-t border-[#E4E4E7] py-6 dark:border-[#27272A]"
      >
        <h2
          id="about-privacy-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]"
        >
          Zero-PHI &amp; Privacy Architecture
        </h2>

        <div className="mt-4 divide-y divide-[#E4E4E7] rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#111113]">
          {PRIVACY_SPECS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3 px-4 py-3.5">
                <Icon
                  strokeWidth={1.5}
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#14B8A6]"
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    {item.title}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                    {item.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Educational Disclaimer */}
      <section
        aria-labelledby="about-disclaimer-heading"
        className="border-t border-[#E4E4E7] py-6 dark:border-[#27272A]"
      >
        <h2
          id="about-disclaimer-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]"
        >
          Educational Disclaimer
        </h2>

        <div className="mt-3 rounded-md border border-[#E4E4E7] bg-zinc-100/60 p-4 text-[13px] leading-relaxed text-[#18181B] dark:border-[#27272A] dark:bg-zinc-900/60 dark:text-[#F4F4F5]">
          <p className="italic">
            SurgShelf &amp; OR Prep is an educational tool designed for medical student exam
            preparation and self-study. It is not a medical device and does not replace clinical
            judgment, institutional protocols, or attending physician supervision.
          </p>
        </div>
      </section>

      {/* 5. Quick-Start: Offline Install & Keyboard Shortcuts */}
      <section
        aria-labelledby="about-quickstart-heading"
        className="border-t border-[#E4E4E7] py-6 dark:border-[#27272A]"
      >
        <h2
          id="about-quickstart-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]"
        >
          Quick-Start: Offline Install &amp; Keyboard Shortcuts
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {/* Install Offline (PWA) */}
          <div className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]">
            <h3 className="text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              Install Offline (PWA)
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs text-[#52525B] dark:text-[#A1A1AA]">
              <li className="flex flex-col gap-0.5">
                <span className="font-mono text-[11px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                  iOS (Safari)
                </span>
                <span>
                  Tap Share → <em className="not-italic font-medium text-[#18181B] dark:text-[#F4F4F5]">Add to Home Screen</em>
                </span>
              </li>
              <li className="flex flex-col gap-0.5 border-t border-[#E4E4E7] pt-2.5 dark:border-[#27272A]">
                <span className="font-mono text-[11px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                  Android (Chrome)
                </span>
                <span>
                  Tap Menu (⋮) → <em className="not-italic font-medium text-[#18181B] dark:text-[#F4F4F5]">Install App</em>
                </span>
              </li>
            </ul>
          </div>

          {/* Desktop Shortcuts */}
          <div className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]">
            <h3 className="text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              Desktop Shortcuts
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs text-[#52525B] dark:text-[#A1A1AA]">
              <li className="flex items-center justify-between gap-2">
                <span>Global quick search</span>
                <span className="inline-flex shrink-0 items-center gap-1">
                  <Kbd>⌘K</Kbd>
                  <span className="font-mono text-[10px] text-[#A1A1AA]">/</span>
                  <Kbd>Ctrl+K</Kbd>
                </span>
              </li>
              <li className="flex items-center justify-between gap-2 border-t border-[#E4E4E7] pt-2.5 dark:border-[#27272A]">
                <span>Focus table filter</span>
                <Kbd>/</Kbd>
              </li>
              <li className="flex items-center justify-between gap-2 border-t border-[#E4E4E7] pt-2.5 dark:border-[#27272A]">
                <span>Toggle sidebar</span>
                <Kbd>[</Kbd>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 6. Author, Clinical Corrections & License */}
      <section
        aria-labelledby="about-author-heading"
        className="border-t border-[#E4E4E7] pt-6 dark:border-[#27272A]"
      >
        <h2
          id="about-author-heading"
          className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]"
        >
          Author, Clinical Corrections &amp; License
        </h2>

        <div className="mt-3 text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]">
          Jamal Raja, MS3 · St. George&apos;s University School of Medicine
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <a
            href="https://github.com/JamalRaja/surgshelf-or-prep"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6] dark:hover:text-[#14B8A6]"
          >
            <span>GitHub Repository</span>
            <ExternalLink strokeWidth={1.5} className="h-3.5 w-3.5" />
          </a>
          <a
            href="https://github.com/JamalRaja/surgshelf-or-prep/issues/new"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6] dark:hover:text-[#14B8A6]"
          >
            <span>Report a Clinical Error / Suggest Case</span>
            <ExternalLink strokeWidth={1.5} className="h-3.5 w-3.5" />
          </a>
        </div>

        <p className="mt-5 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
          Application source code is open-source under the{' '}
          <span className="font-mono font-medium text-[#18181B] dark:text-[#F4F4F5]">
            MIT License
          </span>
          . Third-party open-license anatomical plates, photographs, and embedded media retain their
          original Creative Commons or Public Domain attributions.
        </p>
      </section>
    </article>
  );
}
