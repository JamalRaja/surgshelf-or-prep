import { Link } from 'react-router-dom';
import { ArrowRight, Printer } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { ClinicalFooter } from '../components/layout/ClinicalFooter';
import { HeroSheen, StaggerGroup, StaggerItem } from '../components/motion/MotionPrimitives';

interface PocketCardEntry {
  id: string;
  rotation: 'Surgery' | 'Internal Medicine' | 'Shared Tool';
  title: string;
  contents: string;
  to: string;
}

const POCKET_CARDS: readonly PocketCardEntry[] = [
  {
    id: 'pc-periop-meds',
    rotation: 'Shared Tool',
    title: 'Perioperative Meds & PAUSE Protocol',
    contents: 'Hold vs. Continue countdown windows (Warfarin, DOACs, P2Y12, SGLT2i, GLP-1, ACEi/ARB, steroids) + DAPT stent delays.',
    to: '/periop-meds',
  },
  {
    id: 'pc-antibiotics',
    rotation: 'Surgery',
    title: 'Surgical Antibiotics & SCIP Prophylaxis',
    contents: '14-agent spectrum matrix, 8 empiric regimens (NSTI, IAI, open fracture, C. diff), and intraoperative redosing intervals.',
    to: '/antibiotics',
  },
  {
    id: 'pc-anesthesia',
    rotation: 'Surgery',
    title: 'Anesthesia Essentials & OR Crises',
    contents: 'NPO 2–4–6–8 rule, ASA/Mallampati classes, induction/paralytic agents, local anesthetic max-dose calculator, MH & LAST.',
    to: '/anesthesia',
  },
  {
    id: 'pc-sicu',
    rotation: 'Surgery',
    title: 'SICU Lines, Drains & Trauma Protocols',
    contents: 'Central lines, tubes, drains, ICU drips, Brain Injury Guidelines (BIG 1–3), ARDSNet, ATLS shock classes, and bedside calculators.',
    to: '/sicu',
  },
  {
    id: 'pc-vascular',
    rotation: 'Surgery',
    title: 'Vascular Rounding & Criteria',
    contents: 'Bilateral pulse/Doppler grid, post-op checklists, Rutherford ALI, EVAR endoleaks, AAA/NASCET thresholds, ABI & WIfI.',
    to: '/vascular',
  },
  {
    id: 'pc-or-survival',
    rotation: 'Surgery',
    title: 'OR Survival Field Manual',
    contents: 'Instrument look-alike spotters, suture cutting-length rules, 30° laparoscope optics, knot throw counts, and sterile field checklist.',
    to: '/or-survival',
  },
  {
    id: 'pc-telemetry',
    rotation: 'Internal Medicine',
    title: 'ECG, Telemetry & ACLS Protocols',
    contents: '12 calibrated Lead II rhythms, ACLS unstable/stable pathways, 12-lead STEMI territory map, QTc calculator, and Vaughan Williams AP.',
    to: '/im/telemetry',
  },
  {
    id: 'pc-im-arrhythmias',
    rotation: 'Internal Medicine',
    title: 'Arrhythmia Bedside Flowcharts',
    contents: 'Interactive & printable decision trees for A-Fib with RVR, SVT vs. VT (narrow/wide, regular/irregular), and Bradycardia / AV blocks.',
    to: '/im/arrhythmias',
  },
  {
    id: 'pc-im-templates',
    rotation: 'Internal Medicine',
    title: 'Problem-Based A&P Templates & H&P Skeleton',
    contents: 'One-tap floor A&P notes and orders for ADHF, CAP, AKI, DKA, GI Bleed, Sepsis, and the MS3 Admission H&P oral presentation guide.',
    to: '/im/templates',
  },
  {
    id: 'pc-im-fluids',
    rotation: 'Internal Medicine',
    title: 'Fluids & Electrolyte Repletion',
    contents: '4–2–1 maintenance, Free Water Deficit, and K+ estimator calculators plus K+, Mg2+, Phos oral vs. IV cautions and tele thresholds.',
    to: '/im/fluids-lytes',
  },
  {
    id: 'pc-im-antibiotics',
    rotation: 'Internal Medicine',
    title: 'IM Empiric Antibiotics Matrix',
    contents: 'CAP (outpt/inpt/ICU), HAP/VAP, UTI/pyelo, cellulitis, SBP, meningitis, and sepsis with IDSA sources and PCN-allergy alternatives.',
    to: '/im/antibiotics',
  },
  {
    id: 'pc-im-meds',
    rotation: 'Internal Medicine',
    title: 'IM Brand ↔ Generic & Hold Triggers',
    contents: 'Diuretics, GDMT (ARNI, SGLT2i, beta-blockers, MRAs), DOACs, statins, insulins, and antihypertensives with explicit hold thresholds.',
    to: '/im/meds',
  },
  {
    id: 'pc-im-calcs',
    rotation: 'Internal Medicine',
    title: 'Acid-Base & Clinical Calculators',
    contents: 'Anion Gap + Delta-Delta, Winter’s Formula, Corrected Na+/Ca2+, FENa/FEUrea, Light’s Criteria, Wells PE/PERC, and CHA2DS2-VASc.',
    to: '/im/calculators',
  },
  {
    id: 'pc-tools-drains',
    rotation: 'Shared Tool',
    title: 'Lines, Tubes & Drains Guide',
    contents: 'Visual schematic cards for JP, Blake, Hemovac, Penrose, Chest Tube, NG/Dobhoff, Central Line, and Art Line — 5 AM checks & removal criteria.',
    to: '/tools/drains',
  },
  {
    id: 'pc-surg-templates',
    rotation: 'Surgery',
    title: 'Surgery Floor Rounding Templates',
    contents: 'One-tap copyable POD1–POD3 SOAP post-op check, Pre-Op H&P, and Brief Op-Note skeleton.',
    to: '/surgery/templates',
  },
] as const;

export default function PocketCardsPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-8">
      <PageHeader
        eyebrow="SHARED TOOLS · PRINTABLE REFERENCE"
        title="Pocket Cards"
        subtitle="White-coat ready clinical sheets formatted automatically with high-contrast black-on-white @media print rules."
        printable
      />

      <div className="relative flex items-center gap-2.5 overflow-hidden rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#52525B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] print:hidden">
        <HeroSheen />
        <Printer strokeWidth={1.5} className="h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#14B8A6]" />
        <span>
          Open any module below and press{' '}
          <span className="font-mono font-medium text-[#18181B] dark:text-[#F4F4F5]">Print</span>{' '}
          (or <span className="font-mono font-medium text-[#18181B] dark:text-[#F4F4F5]">Cmd/Ctrl+P</span>)
          — dark backgrounds, sidebars, and filters are stripped automatically for US Letter output.
        </span>
      </div>

      <StaggerGroup className="grid gap-3 sm:grid-cols-2">
        {POCKET_CARDS.map((card) => (
          <StaggerItem key={card.id}>
          <Link
            to={card.to}
            data-testid={`pocket-card-${card.id}`}
            className="flex h-full flex-col justify-between rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 transition-all duration-150 hover:border-[#0F766E] active:scale-[0.98] dark:border-[#27272A] dark:bg-[#111113] dark:hover:border-[#14B8A6]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                  {card.rotation}
                </span>
                <span className="font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                  US Letter
                </span>
              </div>
              <h2 className="mt-1.5 text-sm font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
                {card.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                {card.contents}
              </p>
            </div>

            <div className="mt-3.5 flex items-center justify-between border-t border-[#E4E4E7] pt-2.5 font-mono text-[11px] text-[#52525B] dark:border-[#27272A] dark:text-[#A1A1AA]">
              <span>{card.to}</span>
              <ArrowRight strokeWidth={1.5} className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#14B8A6]" />
            </div>
          </Link>
          </StaggerItem>
        ))}
      </StaggerGroup>

      <ClinicalFooter />
    </div>
  );
}
