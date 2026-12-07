import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Copy, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { POSTOP_CHECKLISTS, VASCULAR_SOAP_TEMPLATE } from '../../data/vascular';
import { cn } from '../../lib/cn';

type PulseGrade = '2+' | '1+' | 'T' | 'B' | 'M' | 'V' | '0';
type SideKey = 'R' | 'L';
type SiteKey = 'Fem' | 'Pop' | 'DP' | 'PT';

const PULSE_CYCLE: readonly PulseGrade[] = ['2+', '1+', 'T', 'B', 'M', 'V', '0'] as const;

const PULSE_META: Record<PulseGrade, { label: string; style: string }> = {
  '2+': {
    label: 'Normal',
    style:
      'border-[#059669]/40 bg-[#059669]/5 text-[#059669] dark:border-[#10B981]/40 dark:bg-[#10B981]/10 dark:text-[#10B981]',
  },
  '1+': {
    label: 'Diminished',
    style:
      'border-[#0F766E]/40 bg-[#0F766E]/5 text-[#0F766E] dark:border-[#14B8A6]/40 dark:bg-[#14B8A6]/10 dark:text-[#14B8A6]',
  },
  T: {
    label: 'Triphasic',
    style:
      'border-[#059669]/40 bg-[#059669]/5 text-[#059669] dark:border-[#10B981]/40 dark:bg-[#10B981]/10 dark:text-[#10B981]',
  },
  B: {
    label: 'Biphasic',
    style:
      'border-[#0F766E]/40 bg-[#0F766E]/5 text-[#0F766E] dark:border-[#14B8A6]/40 dark:bg-[#14B8A6]/10 dark:text-[#14B8A6]',
  },
  M: {
    label: 'Monophasic',
    style:
      'border-[#D97706]/50 bg-[#D97706]/5 text-[#D97706] dark:border-[#F59E0B]/50 dark:bg-[#F59E0B]/10 dark:text-[#F59E0B]',
  },
  V: {
    label: 'Venous only',
    style:
      'border-[#DC2626]/50 bg-[#DC2626]/5 text-[#DC2626] dark:border-[#EF4444]/50 dark:bg-[#EF4444]/10 dark:text-[#EF4444]',
  },
  '0': {
    label: 'Absent',
    style:
      'border-[#DC2626]/60 bg-[#DC2626]/10 text-[#DC2626] dark:border-[#EF4444]/60 dark:bg-[#EF4444]/15 dark:text-[#EF4444]',
  },
};

const SITES: readonly SiteKey[] = ['Fem', 'Pop', 'DP', 'PT'] as const;

type PulseGridState = Record<SideKey, Record<SiteKey, PulseGrade>>;

function makeDefaultGrid(): PulseGridState {
  return {
    R: { Fem: '2+', Pop: '2+', DP: '2+', PT: '2+' },
    L: { Fem: '2+', Pop: '2+', DP: '2+', PT: '2+' },
  };
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to textarea copy fallback
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

interface VascularRoundingProps {
  highlightedId?: string | null;
}

export function VascularRounding({ highlightedId }: VascularRoundingProps) {
  const [grid, setGrid] = useState<PulseGridState>(makeDefaultGrid);
  const [copiedPulse, setCopiedPulse] = useState(false);
  const [copiedSoap, setCopiedSoap] = useState(false);

  const [openChecklists, setOpenChecklists] = useState<Record<string, boolean>>({
    'chk-cea': true,
    'chk-bypass': false,
    'chk-evar': false,
    'chk-access': false,
    'chk-wound': false,
  });

  useEffect(() => {
    if (!highlightedId) return;
    if (highlightedId.startsWith('chk-')) {
      setOpenChecklists((prev) => ({ ...prev, [highlightedId]: true }));
    }
    const t = window.setTimeout(() => {
      const el = document.getElementById(highlightedId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    return () => window.clearTimeout(t);
  }, [highlightedId]);

  const formattedPulseLine = useMemo(() => {
    const r = SITES.map((s) => `${s} ${grid.R[s]}`).join(' | ');
    const l = SITES.map((s) => `${s} ${grid.L[s]}`).join(' | ');
    return `Pulses — R: ${r} ; L: ${l}`;
  }, [grid]);

  const cycleCell = (side: SideKey, site: SiteKey) => {
    setGrid((prev) => {
      const cur = prev[side][site];
      const idx = PULSE_CYCLE.indexOf(cur);
      const next = PULSE_CYCLE[(idx + 1) % PULSE_CYCLE.length];
      return {
        ...prev,
        [side]: {
          ...prev[side],
          [site]: next,
        },
      };
    });
  };

  const handleCopyPulseLine = async () => {
    const ok = await copyText(formattedPulseLine);
    if (ok) {
      setCopiedPulse(true);
      toast.success('Pulse exam copied', { description: formattedPulseLine });
      window.setTimeout(() => setCopiedPulse(false), 1800);
    } else {
      toast.error('Clipboard unavailable — select and copy the line manually.');
    }
  };

  const handleCopySoap = async () => {
    const ok = await copyText(VASCULAR_SOAP_TEMPLATE);
    if (ok) {
      setCopiedSoap(true);
      toast.success('60-second vascular SOAP template copied');
      window.setTimeout(() => setCopiedSoap(false), 1800);
    } else {
      toast.error('Clipboard unavailable — select and copy manually.');
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Interactive Bilateral Pulse & Doppler Quick-Grid */}
      <section
        id="pulse-grid"
        className={cn(
          'rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113] sm:p-5',
          highlightedId === 'pulse-grid'
            ? 'border-[#0F766E] dark:border-[#14B8A6]'
            : 'border-[#E4E4E7] dark:border-[#27272A]'
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E4E4E7] pb-3.5 dark:border-[#27272A]">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
              5:30 AM PRE-ROUNDING EXAM
            </div>
            <h2 className="mt-0.5 text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
              Bilateral Pulse &amp; Doppler Quick-Grid
            </h2>
            <p className="mt-0.5 text-xs text-[#52525B] dark:text-[#A1A1AA]">
              Click any vessel cell to cycle through{' '}
              <span className="font-mono">2+ → 1+ → T → B → M → V → 0</span>.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setGrid(makeDefaultGrid())}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
            >
              <RotateCcw strokeWidth={1.5} className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={handleCopyPulseLine}
              data-testid="copy-pulse-line-btn"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#0F766E] bg-[#0F766E] px-3 py-1.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#115E59] dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B] dark:hover:bg-[#2DD4BF]"
            >
              {copiedPulse ? (
                <Check strokeWidth={1.5} className="h-3.5 w-3.5" />
              ) : (
                <Copy strokeWidth={1.5} className="h-3.5 w-3.5" />
              )}
              <span>{copiedPulse ? 'Copied' : 'Copy Pulse Line'}</span>
            </button>
          </div>
        </div>

        {/* Interactive 2x4 Grid */}
        <div className="mt-4 overflow-x-auto">
          <div className="min-w-[320px] space-y-2.5">
            <div className="grid grid-cols-[64px_repeat(4,minmax(0,1fr))] gap-2 text-center font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
              <div className="text-left">Side</div>
              {SITES.map((site) => (
                <div key={site}>{site}</div>
              ))}
            </div>

            {(['R', 'L'] as const).map((side) => (
              <div
                key={side}
                className="grid grid-cols-[64px_repeat(4,minmax(0,1fr))] items-center gap-2"
              >
                <div className="font-mono text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                  {side === 'R' ? 'Right' : 'Left'}
                </div>
                {SITES.map((site) => {
                  const val = grid[side][site];
                  const meta = PULSE_META[val];
                  return (
                    <button
                      key={`${side}-${site}`}
                      type="button"
                      data-testid={`pulse-cell-${side}-${site}`}
                      onClick={() => cycleCell(side, site)}
                      aria-label={`${side === 'R' ? 'Right' : 'Left'} ${site}: ${val} (${meta.label}). Click to cycle.`}
                      className={cn(
                        'flex flex-col items-center justify-center rounded-md border px-2 py-2.5 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] dark:focus-visible:ring-[#14B8A6]',
                        meta.style
                      )}
                    >
                      <span className="font-mono text-sm font-semibold tabular-nums leading-none">
                        {val}
                      </span>
                      <span className="mt-1 truncate text-[10px] font-medium opacity-85">
                        {meta.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Live Note-Ready Preview */}
        <div
          data-testid="pulse-line-preview"
          className="mt-4 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 font-mono text-xs tabular-nums text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5]"
        >
          {formattedPulseLine}
        </div>

        {/* 2. Doppler Signal & Pulse Grading Reference Strip */}
        <div className="mt-3 flex flex-col gap-1.5 border-t border-[#E4E4E7] pt-3 text-[11px] text-[#52525B] dark:border-[#27272A] dark:text-[#A1A1AA] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#18181B] dark:text-[#F4F4F5]">
            Palpation:
          </div>
          <span>
            <strong className="font-mono text-[#18181B] dark:text-[#F4F4F5]">0</strong> Absent ·{' '}
            <strong className="font-mono text-[#18181B] dark:text-[#F4F4F5]">1+</strong> Diminished ·{' '}
            <strong className="font-mono text-[#18181B] dark:text-[#F4F4F5]">2+</strong> Normal ·{' '}
            <strong className="font-mono text-[#18181B] dark:text-[#F4F4F5]">3+</strong> Bounding / Aneurysmal
          </span>
          <span className="hidden text-[#E4E4E7] dark:text-[#27272A] sm:inline">|</span>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#18181B] dark:text-[#F4F4F5]">
            Doppler:
          </div>
          <span>
            <strong className="font-mono text-[#059669] dark:text-[#10B981]">T</strong> Triphasic (normal elastic recoil) ·{' '}
            <strong className="font-mono text-[#0F766E] dark:text-[#14B8A6]">B</strong> Biphasic (mild disease) ·{' '}
            <strong className="font-mono text-[#D97706] dark:text-[#F59E0B]">M</strong> Monophasic (proximal stenosis) ·{' '}
            <strong className="font-mono text-[#DC2626] dark:text-[#EF4444]">V</strong> Venous only (threatened limb)
          </span>
        </div>
      </section>

      {/* 3. Procedure-Specific Post-Op Rounding Checklists */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
              PROCEDURE-SPECIFIC CHECKLISTS
            </div>
            <h2 className="mt-0.5 text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
              Post-Op Floor &amp; Cross-Cover Rounding
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setOpenChecklists(
                  Object.fromEntries(POSTOP_CHECKLISTS.map((c) => [c.id, true]))
                )
              }
              className="rounded border border-[#E4E4E7] px-2 py-1 font-mono text-[10px] text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
            >
              Expand All
            </button>
            <button
              type="button"
              onClick={() =>
                setOpenChecklists(
                  Object.fromEntries(POSTOP_CHECKLISTS.map((c) => [c.id, false]))
                )
              }
              className="rounded border border-[#E4E4E7] px-2 py-1 font-mono text-[10px] text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
            >
              Collapse All
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {POSTOP_CHECKLISTS.map((chk) => {
            const isOpen = !!openChecklists[chk.id];
            const isHighlighted = highlightedId === chk.id;
            return (
              <div
                key={chk.id}
                id={chk.id}
                className={cn(
                  'rounded-md border bg-[#FFFFFF] dark:bg-[#111113]',
                  isHighlighted
                    ? 'border-[#0F766E] dark:border-[#14B8A6]'
                    : 'border-[#E4E4E7] dark:border-[#27272A]'
                )}
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenChecklists((prev) => ({ ...prev, [chk.id]: !prev[chk.id] }))
                  }
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-[#FAFAFA] dark:hover:bg-[#18181B]/60"
                >
                  <div className="flex items-center gap-2.5">
                    {isOpen ? (
                      <ChevronDown
                        strokeWidth={1.5}
                        className="h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#14B8A6]"
                      />
                    ) : (
                      <ChevronRight
                        strokeWidth={1.5}
                        className="h-4 w-4 shrink-0 text-[#52525B] dark:text-[#A1A1AA]"
                      />
                    )}
                    <div>
                      <div className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                        {chk.title}
                      </div>
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                        {chk.subtitle} · {chk.items.length} checks
                      </div>
                    </div>
                  </div>
                </button>

                {isOpen && (
                  <div className="divide-y divide-[#E4E4E7] border-t border-[#E4E4E7] dark:divide-[#27272A] dark:border-[#27272A]">
                    {chk.items.map((item) => (
                      <div key={item.label} className="px-4 py-3">
                        <div className="text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                          {item.label}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Copyable 60-Second Vascular Rounding Presentation Template */}
      <section
        id="soap-template"
        className={cn(
          'rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113] sm:p-5',
          highlightedId === 'soap-template'
            ? 'border-[#0F766E] dark:border-[#14B8A6]'
            : 'border-[#E4E4E7] dark:border-[#27272A]'
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E4E4E7] pb-3.5 dark:border-[#27272A]">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
              ATTENDING PRESENTATION SCRIPT
            </div>
            <h2 className="mt-0.5 text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
              60-Second Vascular Rounding SOAP Template
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCopySoap}
            data-testid="copy-soap-btn"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6] dark:hover:text-[#14B8A6]"
          >
            {copiedSoap ? (
              <Check strokeWidth={1.5} className="h-3.5 w-3.5 text-[#059669] dark:text-[#10B981]" />
            ) : (
              <Copy strokeWidth={1.5} className="h-3.5 w-3.5" />
            )}
            <span>{copiedSoap ? 'Copied' : 'Copy SOAP Template'}</span>
          </button>
        </div>

        <pre className="mt-3.5 overflow-x-auto whitespace-pre-wrap rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3.5 font-mono text-xs leading-relaxed text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5]">
          {VASCULAR_SOAP_TEMPLATE}
        </pre>
      </section>
    </div>
  );
}
