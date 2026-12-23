import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, RotateCcw, X } from 'lucide-react';
import { CLINICAL_EASE } from '../motion/MotionPrimitives';
import { cn } from '../../lib/cn';

interface CulpritDrillCase {
  id: string;
  label: string;
  stUp: readonly string[];
  stDown: readonly string[];
  culprit: string;
  choices: readonly string[];
  explanation: string;
}

const LEAD_ORDER = [
  ['I', 'aVR', 'V1', 'V4'],
  ['II', 'aVL', 'V2', 'V5'],
  ['III', 'aVF', 'V3', 'V6'],
] as const;

const DRILL_CASES: readonly CulpritDrillCase[] = [
  {
    id: 'drill-inf',
    label: 'Case 1 · Diaphoresis + bradycardia (HR 44)',
    stUp: ['II', 'III', 'aVF'],
    stDown: ['I', 'aVL'],
    culprit: 'RCA (Inferior)',
    choices: ['RCA (Inferior)', 'LAD (Anterior)', 'LCx (Lateral)', 'Posterior (LCx/RCA)'],
    explanation: 'ST↑ in II, III, aVF with reciprocal ST↓ in I, aVL indicates Inferior STEMI (RCA ~80%). Avoid nitrates/morphine until you rule out RV infarct (check V4R)!',
  },
  {
    id: 'drill-ant',
    label: 'Case 2 · Substernal chest pressure + crackles',
    stUp: ['V1', 'V2', 'V3', 'V4'],
    stDown: ['II', 'III', 'aVF'],
    culprit: 'LAD (Anterior)',
    choices: ['RCA (Inferior)', 'LAD (Anterior)', 'LCx (Lateral)', 'Posterior (LCx/RCA)'],
    explanation: 'ST↑ in V1–V4 localizes to the Anterior/Anteroseptal wall — culprit is the LAD ("widowmaker"). High risk for cardiogenic shock, LV aneurysm, and complete heart block.',
  },
  {
    id: 'drill-lat',
    label: 'Case 3 · Jaw pain radiating to left arm',
    stUp: ['I', 'aVL', 'V5', 'V6'],
    stDown: ['III', 'aVF'],
    culprit: 'LCx (Lateral)',
    choices: ['RCA (Inferior)', 'LAD (Anterior)', 'LCx (Lateral)', 'Posterior (LCx/RCA)'],
    explanation: 'ST↑ in I, aVL, V5, V6 with reciprocal inferior ST↓ (III, aVF) points to the Left Circumflex (LCx) supplying the lateral wall.',
  },
  {
    id: 'drill-post',
    label: 'Case 4 · Acute dyspnea; prominent R waves in V1–V2',
    stUp: [],
    stDown: ['V1', 'V2', 'V3'],
    culprit: 'Posterior (LCx/RCA)',
    choices: ['RCA (Inferior)', 'LAD (Anterior)', 'LCx (Lateral)', 'Posterior (LCx/RCA)'],
    explanation: 'Isolated horizontal ST↓ in V1–V3 with tall R waves is the mirror image of Posterior STEMI (LCx or RCA). Immediately obtain posterior leads V7–V9 to confirm ST↑!',
  },
];

function MiniLeadSvg({ lead, status }: { lead: string; status: 'up' | 'down' | 'flat' }) {
  const strokeColor =
    status === 'up'
      ? '#DC2626'
      : status === 'down'
        ? '#D97706'
        : 'currentColor';

  // Deterministic stylized P-QRS-ST-T contour
  const pathD =
    status === 'up'
      ? 'M2,22 L10,22 Q13,18 16,22 L20,22 L23,25 L26,6 L29,24 L31,15 L40,14 Q45,10 49,22 L58,22'
      : status === 'down'
        ? 'M2,22 L10,22 Q13,18 16,22 L20,22 L23,25 L26,6 L29,24 L31,29 L41,29 Q45,32 49,22 L58,22'
        : 'M2,22 L10,22 Q13,18 16,22 L20,22 L23,25 L26,6 L29,24 L32,22 L40,22 Q44,17 48,22 L58,22';

  return (
    <div
      className={cn(
        'rounded border p-1.5',
        status === 'up'
          ? 'border-[#DC2626]/40 bg-[#DC2626]/5 dark:border-[#EF4444]/40 dark:bg-[#EF4444]/10'
          : status === 'down'
            ? 'border-[#D97706]/40 bg-[#D97706]/5 dark:border-[#F59E0B]/40 dark:bg-[#F59E0B]/10'
            : 'border-[#E4E4E7] bg-[#FAFAFA] dark:border-[#27272A] dark:bg-[#09090B]'
      )}
    >
      <div className="flex items-center justify-between font-mono text-[9.5px] font-semibold">
        <span className="text-[#18181B] dark:text-[#F4F4F5]">{lead}</span>
        {status === 'up' && <span className="text-[#DC2626] dark:text-[#F87171]">ST↑</span>}
        {status === 'down' && <span className="text-[#D97706] dark:text-[#F59E0B]">ST↓</span>}
      </div>
      <svg
        viewBox="0 0 60 36"
        className="mt-0.5 h-8 w-full text-[#71717A] dark:text-[#71717A]"
        aria-label={`${lead} waveform ${status}`}
      >
        <motion.path
          key={pathD}
          d={pathD}
          fill="none"
          stroke={strokeColor}
          strokeWidth={status === 'flat' ? 1.4 : 2}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.42, ease: CLINICAL_EASE }}
        />
      </svg>
    </div>
  );
}

export function SpotCulpritDrill() {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  const current = useMemo(() => DRILL_CASES[index] ?? DRILL_CASES[0], [index]);

  const handlePick = (choice: string) => {
    if (picked !== null) return;
    setPicked(choice);
    setScore((prev) => ({
      correct: prev.correct + (choice === current.culprit ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  const handleNext = () => {
    setPicked(null);
    setIndex((prev) => (prev + 1) % DRILL_CASES.length);
  };

  const handleReset = () => {
    setPicked(null);
    setIndex(0);
    setScore({ correct: 0, total: 0 });
  };

  return (
    <section
      id="spot-culprit-drill"
      data-testid="spot-culprit-drill"
      className="space-y-4 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113] print:hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E4E7] pb-3 dark:border-[#27272A]">
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
            30-Second Active-Recall Micro-Drill
          </div>
          <h3 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
            Spot the Culprit Vessel ({current.label})
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span
            data-testid="culprit-score"
            className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5]"
          >
            Score: {score.correct}/{score.total}
          </span>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset culprit drill"
            className="rounded border border-[#E4E4E7] p-1 text-[#52525B] hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:border-[#14B8A6]"
          >
            <RotateCcw strokeWidth={1.5} className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Deterministic 4x3 Mini 12-Lead Grid */}
      <div className="grid grid-cols-4 gap-1.5">
        {LEAD_ORDER.flat().map((lead) => {
          const status = current.stUp.includes(lead)
            ? 'up'
            : current.stDown.includes(lead)
              ? 'down'
              : 'flat';
          return <MiniLeadSvg key={lead} lead={lead} status={status} />;
        })}
      </div>

      {/* Choices */}
      <div className="grid gap-2 sm:grid-cols-2">
        {current.choices.map((choice) => {
          const isPicked = picked === choice;
          const isCorrect = choice === current.culprit;
          const showResult = picked !== null;
          return (
            <button
              key={choice}
              type="button"
              disabled={showResult}
              onClick={() => handlePick(choice)}
              className={cn(
                'flex items-center justify-between rounded-md border px-3 py-2 text-left font-mono text-xs font-medium transition-colors duration-150',
                !showResult &&
                  'border-[#E4E4E7] bg-[#FAFAFA] text-[#18181B] hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6]',
                showResult &&
                  isCorrect &&
                  'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6] dark:bg-[#14B8A6]/15 dark:text-[#5EEAD4]',
                showResult &&
                  isPicked &&
                  !isCorrect &&
                  'border-[#DC2626] bg-[#DC2626]/10 text-[#DC2626] dark:border-[#EF4444] dark:bg-[#EF4444]/15 dark:text-[#F87171]',
                showResult &&
                  !isCorrect &&
                  !isPicked &&
                  'border-[#E4E4E7] bg-[#FAFAFA] text-[#A1A1AA] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#52525B]'
              )}
            >
              <span>{choice}</span>
              {showResult && isCorrect && <Check strokeWidth={1.75} className="h-3.5 w-3.5" />}
              {showResult && isPicked && !isCorrect && <X strokeWidth={1.75} className="h-3.5 w-3.5" />}
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div className="flex flex-col gap-3 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 text-xs sm:flex-row sm:items-center sm:justify-between dark:border-[#27272A] dark:bg-[#09090B]">
          <p className="leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
            <span className="font-mono font-semibold text-[#0F766E] dark:text-[#14B8A6]">
              {current.culprit}:{' '}
            </span>
            {current.explanation}
          </p>
          <button
            type="button"
            onClick={handleNext}
            className="shrink-0 rounded-md border border-[#0F766E] bg-[#0F766E] px-3 py-1.5 font-mono text-[11px] font-medium text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]"
          >
            Next Case
          </button>
        </div>
      )}
    </section>
  );
}
