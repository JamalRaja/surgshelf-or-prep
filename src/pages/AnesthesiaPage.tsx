import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  RotateCcw,
  Search,
  Syringe,
  X,
} from 'lucide-react';
import {
  APFEL_FACTORS,
  APFEL_RISK_TABLE,
  ASA_CLASSES,
  DIFFICULT_AIRWAY_PREDICTORS,
  INDUCTION_AND_NMB_AGENTS,
  LOCAL_ANESTHETICS,
  MALLAMPATI_CLASSES,
  NEURAXIAL_COMPARISON,
  NPO_RULES,
  OR_EMERGENCIES,
  type AnesthesiaDrugGroup,
} from '../data/anesthesia';
import { cn } from '../lib/cn';
import { PageHeader } from '../components/layout/PageHeader';
import { ClinicalFooter } from '../components/layout/ClinicalFooter';
import { OrMobileSwitcher } from '../components/layout/OrMobileSwitcher';
import { Kbd } from '../components/ui/kbd';
import { Tabs, type TabOption } from '../components/ui/tabs';

type AnesthesiaTab = 'airway' | 'local' | 'emergencies';

const VALID_TABS: readonly AnesthesiaTab[] = ['airway', 'local', 'emergencies'];

function parseTab(raw: string | null): AnesthesiaTab {
  if (raw && (VALID_TABS as readonly string[]).includes(raw)) {
    return raw as AnesthesiaTab;
  }
  return 'airway';
}

function parsePositive(raw: string): number | null {
  if (!raw.trim()) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

const inputClass =
  'h-9 w-full rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 font-mono text-xs tabular-nums text-[#18181B] placeholder-[#A1A1AA] focus:border-[#0F766E] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:placeholder-[#52525B] dark:focus:border-[#14B8A6]';

export default function AnesthesiaPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = parseTab(searchParams.get('tab'));
  const highlightedItemId = searchParams.get('item');

  // Airway & Drugs filter state
  const [drugGroup, setDrugGroup] = useState<AnesthesiaDrugGroup | 'All'>('All');
  const [drugQuery, setDrugQuery] = useState('');
  const filterInputRef = useRef<HTMLInputElement | null>(null);

  // Local Anesthetic Calculator state
  const [weightInput, setWeightInput] = useState('70');
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('kg');
  const [lidoConc, setLidoConc] = useState<10 | 20>(10); // 1% (10 mg/mL) or 2% (20 mg/mL)
  const [bupiConc, setBupiConc] = useState<2.5 | 5>(2.5); // 0.25% (2.5 mg/mL) or 0.5% (5 mg/mL)

  // Apfel PONV Score state
  const [apfelChecked, setApfelChecked] = useState<Record<string, boolean>>({
    female: false,
    nonsmoker: true,
    history: false,
    opioids: true,
  });

  const setActiveTab = (nextTab: AnesthesiaTab) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', nextTab);
    next.delete('item');
    setSearchParams(next, { replace: true });
  };

  // `/` shortcut focuses drug search on Airway & Drugs tab
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (activeTab !== 'airway') return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      e.preventDefault();
      filterInputRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab]);

  // Smooth scroll when deep-linked from Cmd+K
  useEffect(() => {
    if (!highlightedItemId) return;
    if (activeTab === 'airway') {
      setDrugGroup('All');
      setDrugQuery('');
    }
    const timer = window.setTimeout(() => {
      const el = document.getElementById(highlightedItemId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [highlightedItemId, activeTab]);

  const filteredDrugs = useMemo(() => {
    const q = drugQuery.trim().toLowerCase();
    return INDUCTION_AND_NMB_AGENTS.filter((d) => {
      if (drugGroup !== 'All' && d.group !== drugGroup) return false;
      if (!q) return true;
      return `${d.name} ${d.group} ${d.mechanism} ${d.keyEffects} ${d.surgicalPearl} ${d.warningTag ?? ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [drugGroup, drugQuery]);

  // Local Anesthetic Calculator math (strictly guarded against 0 / empty / negative)
  const weightKg = useMemo<number | null>(() => {
    const raw = parsePositive(weightInput);
    if (raw === null) return null;
    return weightUnit === 'kg' ? raw : raw / 2.2046226218;
  }, [weightInput, weightUnit]);

  const apfelScore = useMemo(
    () => APFEL_FACTORS.reduce((acc, f) => acc + (apfelChecked[f.id] ? 1 : 0), 0),
    [apfelChecked]
  );
  const apfelInfo = APFEL_RISK_TABLE[apfelScore] ?? APFEL_RISK_TABLE[0];

  const tabOptions: TabOption<AnesthesiaTab>[] = [
    { value: 'airway', label: 'Airway & Drugs' },
    { value: 'local', label: 'Local & Neuraxial' },
    { value: 'emergencies', label: 'OR Emergencies', count: 4 },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-16">
      <OrMobileSwitcher />

      <PageHeader
        eyebrow="OPERATING ROOM · ANESTHESIA ESSENTIALS"
        title="Anesthesia"
        subtitle="ASA NPO rules, airway classification, induction & paralytic pharmacology, local anesthetic max-dose calculator, neuraxial blocks, and OR crisis protocols."
        printable
      />

      <Tabs<AnesthesiaTab>
        options={tabOptions}
        value={activeTab}
        onValueChange={setActiveTab}
        ariaLabel="Anesthesia Essentials Sections"
      />

      {/* ==================== TAB 1: AIRWAY & DRUGS ==================== */}
      {activeTab === 'airway' && (
        <div className="space-y-6">
          {/* Compact ASA NPO 2-4-6-8 Strip */}
          <section id="anes-npo" className="space-y-2">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
              ASA FASTING GUIDELINES · NPO 2–4–6–8 RULE
            </div>
            <div className="grid grid-cols-2 divide-y divide-[#E4E4E7] rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:divide-[#27272A] dark:border-[#27272A] dark:bg-[#111113] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              {NPO_RULES.map((rule) => (
                <div key={rule.hours} className="p-3.5">
                  <div className="font-mono text-2xl font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]">
                    {rule.hours}
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    {rule.intake}
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-[#52525B] dark:text-[#A1A1AA]">
                    {rule.note}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Side-by-Side ASA Physical Status & Mallampati / Difficult Airway Cards */}
          <section className="grid gap-4 lg:grid-cols-2">
            {/* ASA Physical Status (I-VI + E) */}
            <article
              id="anes-asa"
              className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]"
            >
              <div className="border-b border-[#E4E4E7] pb-2.5 dark:border-[#27272A]">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                  PRE-OP RISK STRATIFICATION
                </div>
                <h2 className="mt-0.5 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                  ASA Physical Status (I–VI + E)
                </h2>
              </div>

              <div className="mt-2.5 divide-y divide-[#E4E4E7] text-xs dark:divide-[#27272A]">
                {ASA_CLASSES.map((row) => (
                  <div key={row.cls} className="grid grid-cols-12 gap-2 py-2">
                    <div className="col-span-3 font-mono text-[11px] font-semibold text-[#0F766E] dark:text-[#14B8A6]">
                      {row.cls}
                    </div>
                    <div className="col-span-9">
                      <div className="font-medium text-[#18181B] dark:text-[#F4F4F5]">
                        {row.definition}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                        {row.examples}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </article>

            {/* Mallampati (I-IV) & Difficult Airway Predictors */}
            <article
              id="anes-mallampati"
              className="flex flex-col justify-between rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]"
            >
              <div>
                <div className="border-b border-[#E4E4E7] pb-2.5 dark:border-[#27272A]">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                    AIRWAY ASSESSMENT
                  </div>
                  <h2 className="mt-0.5 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    Mallampati (I–IV) &amp; Difficult Airway Predictors
                  </h2>
                </div>

                <div className="mt-2.5 divide-y divide-[#E4E4E7] text-xs dark:divide-[#27272A]">
                  {MALLAMPATI_CLASSES.map((row) => (
                    <div key={row.cls} className="grid grid-cols-12 gap-2 py-2">
                      <div className="col-span-3 font-mono text-[11px] font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                        {row.cls}
                      </div>
                      <div className="col-span-9">
                        <div className="font-medium text-[#18181B] dark:text-[#F4F4F5]">
                          {row.visible}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                          {row.airwayNote}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 rounded border border-[#D97706]/35 bg-[#D97706]/5 p-3 dark:border-[#F59E0B]/30 dark:bg-[#F59E0B]/10">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#D97706] dark:text-[#F59E0B]">
                  Key Difficult-Airway Red Flags (LEMON)
                </div>
                <ul className="mt-1.5 space-y-1 text-xs text-[#18181B] dark:text-[#F4F4F5]">
                  {DIFFICULT_AIRWAY_PREDICTORS.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            </article>
          </section>

          {/* Induction, Paralytics, Reversal & Volatiles Table */}
          <section className="space-y-3">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between print:hidden">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['All', 'Induction', 'Paralytic', 'Reversal', 'Volatile'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setDrugGroup(g)}
                    className={cn(
                      'rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150',
                      drugGroup === g
                        ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                        : 'border-[#E4E4E7] bg-[#FFFFFF] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]'
                    )}
                  >
                    {g}
                  </button>
                ))}
              </div>

              <div className="relative flex-1 sm:max-w-xs">
                <Search
                  strokeWidth={1.5}
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52525B] dark:text-[#A1A1AA]"
                />
                <input
                  ref={filterInputRef}
                  type="text"
                  value={drugQuery}
                  onChange={(e) => setDrugQuery(e.target.value)}
                  placeholder='Filter Propofol, Sux, Sugammadex...'
                  aria-label="Filter anesthesia pharmacology"
                  className="h-9 w-full rounded-md border border-[#E4E4E7] bg-[#FFFFFF] pl-9 pr-12 text-xs text-[#18181B] placeholder-[#A1A1AA] focus:border-[#0F766E] focus:outline-none dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:placeholder-[#52525B] dark:focus:border-[#14B8A6]"
                />
                {drugQuery ? (
                  <button
                    type="button"
                    onClick={() => setDrugQuery('')}
                    aria-label="Clear filter"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#52525B] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
                  >
                    <X strokeWidth={1.5} className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">
                    <Kbd>/</Kbd>
                  </span>
                )}
              </div>
            </div>

            <div className="overflow-x-auto rounded-md border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#111113]">
              <table className="w-full min-w-[740px] border-collapse text-left text-xs">
                <thead className="sticky top-0 z-10 border-b border-[#E4E4E7] bg-[#FAFAFA] font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
                  <tr>
                    <th className="w-[20%] px-3.5 py-2.5">Agent &amp; Class</th>
                    <th className="w-[22%] px-3 py-2.5">Mechanism</th>
                    <th className="w-[26%] px-3 py-2.5">Key Physiologic Effects</th>
                    <th className="w-[32%] px-3.5 py-2.5">OR Pearl / Hard Contraindication</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#27272A]">
                  {filteredDrugs.map((d) => {
                    const isHighlighted = highlightedItemId === d.id;
                    return (
                      <tr
                        key={d.id}
                        id={d.id}
                        className={cn(
                          isHighlighted && 'bg-[#0F766E]/5 dark:bg-[#14B8A6]/10'
                        )}
                      >
                        <td className="px-3.5 py-3 align-top">
                          <div className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                            {d.name}
                          </div>
                          <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                            {d.group}
                          </div>
                        </td>
                        <td className="px-3 py-3 align-top text-[#52525B] dark:text-[#A1A1AA]">
                          {d.mechanism}
                        </td>
                        <td className="px-3 py-3 align-top leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                          {d.keyEffects}
                        </td>
                        <td className="px-3.5 py-3 align-top space-y-1.5">
                          <p className="leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                            {d.surgicalPearl}
                          </p>
                          {d.warningTag && (
                            <span className="inline-flex items-center gap-1 rounded border border-[#DC2626]/30 bg-[#DC2626]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#DC2626] dark:border-[#EF4444]/30 dark:bg-[#EF4444]/15 dark:text-[#F87171]">
                              <AlertTriangle strokeWidth={1.5} className="h-3 w-3" />
                              <span>{d.warningTag}</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* ==================== TAB 2: LOCAL & NEURAXIAL ==================== */}
      {activeTab === 'local' && (
        <div className="space-y-6">
          {/* Interactive Local Anesthetic Max-Dose Calculator */}
          <section
            id="calc-local-anesthetic"
            className="rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]"
          >
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E4E4E7] pb-3 dark:border-[#27272A]">
              <div>
                <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                  <Syringe strokeWidth={1.5} className="h-3.5 w-3.5" />
                  <span>ZERO-LATENCY BEDSIDE / OR CALCULATOR</span>
                </div>
                <h2 className="mt-0.5 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                  Local Anesthetic Max-Dose &amp; Volume Calculator
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setWeightInput('')}
                className="inline-flex items-center gap-1 rounded border border-[#E4E4E7] px-2 py-1 font-mono text-[10px] font-medium text-[#52525B] transition-colors duration-150 hover:text-[#18181B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:text-[#F4F4F5]"
              >
                <RotateCcw strokeWidth={1.5} className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            {/* Weight + Concentration Controls */}
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label
                    htmlFor="la-weight-input"
                    className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]"
                  >
                    Patient Weight
                  </label>
                  <div className="inline-flex rounded border border-[#E4E4E7] p-0.5 font-mono text-[10px] dark:border-[#27272A]">
                    <button
                      type="button"
                      onClick={() => setWeightUnit('kg')}
                      className={cn(
                        'rounded px-1.5 py-0.5',
                        weightUnit === 'kg'
                          ? 'bg-[#0F766E] text-white dark:bg-[#14B8A6] dark:text-[#09090B]'
                          : 'text-[#52525B] dark:text-[#A1A1AA]'
                      )}
                    >
                      kg
                    </button>
                    <button
                      type="button"
                      onClick={() => setWeightUnit('lbs')}
                      className={cn(
                        'rounded px-1.5 py-0.5',
                        weightUnit === 'lbs'
                          ? 'bg-[#0F766E] text-white dark:bg-[#14B8A6] dark:text-[#09090B]'
                          : 'text-[#52525B] dark:text-[#A1A1AA]'
                      )}
                    >
                      lbs
                    </button>
                  </div>
                </div>
                <input
                  id="la-weight-input"
                  data-testid="la-weight-input"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  placeholder={weightUnit === 'kg' ? 'e.g. 70' : 'e.g. 154'}
                  className={inputClass}
                />
              </div>

              <div>
                <div className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  Lidocaine Concentration
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {([10, 20] as const).map((conc) => (
                    <button
                      key={conc}
                      type="button"
                      onClick={() => setLidoConc(conc)}
                      className={cn(
                        'h-9 rounded-md border font-mono text-xs font-medium transition-colors duration-150',
                        lidoConc === conc
                          ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                          : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]'
                      )}
                    >
                      {conc === 10 ? '1% (10 mg/mL)' : '2% (20 mg/mL)'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                  Bupivacaine Concentration
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {([2.5, 5] as const).map((conc) => (
                    <button
                      key={conc}
                      type="button"
                      onClick={() => setBupiConc(conc)}
                      className={cn(
                        'h-9 rounded-md border font-mono text-xs font-medium transition-colors duration-150',
                        bupiConc === conc
                          ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                          : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]'
                      )}
                    >
                      {conc === 2.5 ? '0.25%' : '0.5%'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 4-Card Live Output Grid */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {LOCAL_ANESTHETICS.map((spec) => {
                const concMgPerMl = spec.family === 'lidocaine' ? lidoConc : bupiConc;
                const rawMg = weightKg !== null ? weightKg * spec.mgPerKg : null;
                const cappedMg = rawMg !== null ? Math.min(rawMg, spec.absMaxMg) : null;
                const capReached = rawMg !== null && rawMg >= spec.absMaxMg;
                const maxMl = cappedMg !== null ? cappedMg / concMgPerMl : null;

                return (
                  <div
                    key={spec.id}
                    data-la-card={spec.id}
                    className="flex flex-col justify-between rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3.5 dark:border-[#27272A] dark:bg-[#09090B]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                          {spec.name}
                        </div>
                        {capReached && (
                          <span
                            data-cap-badge={spec.id}
                            className="shrink-0 rounded border border-[#D97706]/40 bg-[#D97706]/10 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase text-[#D97706] dark:border-[#F59E0B]/40 dark:text-[#F59E0B]"
                          >
                            Cap Reached
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] tabular-nums text-[#52525B] dark:text-[#A1A1AA]">
                        {spec.mgPerKg} mg/kg · cap {spec.absMaxMg} mg
                      </div>

                      <div className="mt-3 flex items-baseline justify-between border-t border-[#E4E4E7] pt-2.5 dark:border-[#27272A]">
                        <div>
                          <div className="font-mono text-[9.5px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
                            Max Dose
                          </div>
                          <div
                            data-la-mg={spec.id}
                            className="font-mono text-lg font-semibold tabular-nums text-[#18181B] dark:text-[#F4F4F5]"
                          >
                            {cappedMg !== null ? `${Math.round(cappedMg)} mg` : '—'}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono text-[9.5px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
                            Max Volume
                          </div>
                          <div
                            data-la-ml={spec.id}
                            className="font-mono text-lg font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]"
                          >
                            {maxMl !== null ? `${maxMl.toFixed(1)} mL` : '—'}
                          </div>
                        </div>
                      </div>
                    </div>

                    <p className="mt-2.5 text-[11px] leading-snug text-[#52525B] dark:text-[#A1A1AA]">
                      {spec.note}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Acidic Infected Tissue Callout */}
            <div className="mt-4 border-l-2 border-[#0F766E] pl-3 text-xs leading-relaxed text-[#18181B] dark:border-[#14B8A6] dark:text-[#F4F4F5]">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                Why Infected Tissue Won&apos;t Numb:{' '}
              </span>
              Local anesthetics are weak bases—acidic pus protonates the drug into its ionized, membrane-impermeable form, preventing diffusion across the neuronal axon to block intracellular Na+ channels.
            </div>
          </section>

          {/* Spinal vs. Epidural & PDPH Comparison */}
          <section
            id="anes-neuraxial"
            className="rounded-lg border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113]"
          >
            <div className="border-b border-[#E4E4E7] pb-2.5 dark:border-[#27272A]">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                REGIONAL ANESTHESIA
              </div>
              <h2 className="mt-0.5 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                Spinal vs. Epidural &amp; Post-Dural Puncture Headache (PDPH)
              </h2>
            </div>

            <div className="mt-3.5 grid gap-4 md:grid-cols-2">
              {[NEURAXIAL_COMPARISON.spinal, NEURAXIAL_COMPARISON.epidural].map((item) => (
                <div
                  key={item.title}
                  className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3.5 dark:border-[#27272A] dark:bg-[#09090B]"
                >
                  <h3 className="text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    {item.title}
                  </h3>
                  <dl className="mt-2.5 space-y-2 text-xs">
                    <div>
                      <dt className="font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
                        Anatomical Target
                      </dt>
                      <dd className="mt-0.5 text-[#18181B] dark:text-[#F4F4F5]">{item.space}</dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
                        Technique &amp; Onset
                      </dt>
                      <dd className="mt-0.5 text-[#18181B] dark:text-[#F4F4F5]">
                        {item.technique} {item.onsetAndBlock}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[10px] uppercase text-[#52525B] dark:text-[#A1A1AA]">
                        Common Surgical Uses
                      </dt>
                      <dd className="mt-0.5 text-[#52525B] dark:text-[#A1A1AA]">{item.useCases}</dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <div className="rounded border border-[#D97706]/30 bg-[#D97706]/5 p-3 text-xs leading-relaxed text-[#18181B] dark:border-[#F59E0B]/30 dark:bg-[#F59E0B]/10 dark:text-[#F4F4F5]">
                {NEURAXIAL_COMPARISON.sympathectomy}
              </div>
              <div className="rounded border border-[#E4E4E7] bg-[#FAFAFA] p-3 text-xs leading-relaxed text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5]">
                {NEURAXIAL_COMPARISON.pdph}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ==================== TAB 3: OR EMERGENCIES ==================== */}
      {activeTab === 'emergencies' && (
        <div className="grid gap-4 md:grid-cols-2">
          {OR_EMERGENCIES.map((em) => {
            const isHighlighted = highlightedItemId === em.id;
            return (
              <article
                key={em.id}
                id={em.id}
                className={cn(
                  'flex flex-col justify-between rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113]',
                  isHighlighted
                    ? 'border-[#DC2626] dark:border-[#EF4444]'
                    : 'border-[#DC2626]/25 dark:border-[#EF4444]/25'
                )}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E4E4E7] pb-2.5 dark:border-[#27272A]">
                    <div>
                      <h2 className="text-sm font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
                        {em.title}
                      </h2>
                      <p className="mt-0.5 text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                        {em.trigger}
                      </p>
                    </div>
                    <span className="rounded border border-[#DC2626]/30 bg-[#DC2626]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#DC2626] dark:border-[#EF4444]/30 dark:bg-[#EF4444]/15 dark:text-[#F87171]">
                      FIRST-LINE TX
                    </span>
                  </div>

                  <div className="rounded border border-[#DC2626]/25 bg-[#DC2626]/5 p-2.5 text-xs font-medium leading-relaxed text-[#18181B] dark:border-[#EF4444]/25 dark:bg-[#EF4444]/10 dark:text-[#F4F4F5]">
                    {em.firstLineTx}
                  </div>

                  <div className="text-xs">
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                      Earliest Signs
                    </div>
                    <p className="mt-0.5 leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                      {em.earliestSigns}
                    </p>
                  </div>

                  <ol className="space-y-1.5 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                    {em.criticalSteps.map((s, idx) => (
                      <li key={s} className="flex gap-2">
                        <span className="font-mono text-[10.5px] font-semibold text-[#DC2626] dark:text-[#F87171]">
                          0{idx + 1}
                        </span>
                        <span className="leading-relaxed">{s}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="mt-3.5 border-t border-[#E4E4E7] pt-3 dark:border-[#27272A]">
                  <div className="flex items-start gap-2 text-xs text-[#18181B] dark:text-[#F4F4F5]">
                    <AlertTriangle
                      strokeWidth={1.5}
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DC2626] dark:text-[#EF4444]"
                    />
                    <p className="leading-relaxed">{em.avoidOrTrap}</p>
                  </div>
                </div>
              </article>
            );
          })}

          {/* Interactive 4th Card: Apfel PONV Risk Score */}
          <article
            id="emerg-apfel"
            className={cn(
              'flex flex-col justify-between rounded-md border bg-[#FFFFFF] p-4 dark:bg-[#111113]',
              highlightedItemId === 'emerg-apfel'
                ? 'border-[#0F766E] dark:border-[#14B8A6]'
                : 'border-[#E4E4E7] dark:border-[#27272A]'
            )}
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2 border-b border-[#E4E4E7] pb-2.5 dark:border-[#27272A]">
                <div>
                  <h2 className="text-sm font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
                    PONV &amp; Interactive Apfel Score
                  </h2>
                  <p className="mt-0.5 text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                    Toggle the 4 independent risk factors to stratify prophylaxis
                  </p>
                </div>
                <span className="rounded border border-[#0F766E]/30 bg-[#0F766E]/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:border-[#14B8A6]/30 dark:bg-[#14B8A6]/15 dark:text-[#5EEAD4]">
                  SCORE {apfelScore} / 4
                </span>
              </div>

              <div className="space-y-2">
                {APFEL_FACTORS.map((f) => {
                  const checked = Boolean(apfelChecked[f.id]);
                  return (
                    <button
                      key={f.id}
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      data-apfel-factor={f.id}
                      onClick={() =>
                        setApfelChecked((prev) => ({ ...prev, [f.id]: !prev[f.id] }))
                      }
                      className={cn(
                        'flex w-full items-center justify-between rounded-md border px-3 py-2 text-left text-xs transition-colors duration-150',
                        checked
                          ? 'border-[#0F766E] bg-[#0F766E]/10 font-medium text-[#18181B] dark:border-[#14B8A6] dark:bg-[#14B8A6]/12 dark:text-[#F4F4F5]'
                          : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]'
                      )}
                    >
                      <span>{f.label}</span>
                      <span
                        className={cn(
                          'flex h-4 w-4 items-center justify-center rounded border',
                          checked
                            ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                            : 'border-[#D4D4D8] dark:border-[#3F3F46]'
                        )}
                      >
                        {checked && <Check strokeWidth={2} className="h-3 w-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 dark:border-[#27272A] dark:bg-[#09090B]">
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                    Estimated PONV Risk
                  </span>
                  <span
                    data-testid="apfel-risk-pct"
                    className="font-mono text-xl font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]"
                  >
                    {apfelInfo.riskPct}%
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                  {apfelInfo.prophylaxis}
                </p>
              </div>
            </div>

            <div className="mt-3.5 border-t border-[#E4E4E7] pt-3 text-xs leading-relaxed text-[#52525B] dark:border-[#27272A] dark:text-[#A1A1AA]">
              PACU Rescue Rule: Never redose the same antiemetic class given in the OR within 6 hours — rescue with a <span className="font-medium text-[#18181B] dark:text-[#F4F4F5]">different receptor class</span> (e.g., if Ondansetron given, rescue with Prochlorperazine/Droperidol/Promethazine).
            </div>
          </article>
        </div>
      )}

      <ClinicalFooter guidelineSource="ASA 2023 · SCIP · ERAS Society" lastReviewed="Dec 2026" />
    </div>
  );
}
