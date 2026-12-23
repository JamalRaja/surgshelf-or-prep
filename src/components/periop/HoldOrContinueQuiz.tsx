import { useMemo, useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { AnimatedNumber } from '../motion/MotionPrimitives';
import { cn } from '../../lib/cn';

interface PeriopQuizItem {
  id: string;
  drug: string;
  scenario: string;
  answer: 'Hold' | 'Continue';
  rationale: string;
  citation: string;
}

const QUIZ_ITEMS: readonly PeriopQuizItem[] = [
  {
    id: 'pq-metoprolol',
    drug: 'Metoprolol Succinate 50 mg daily',
    scenario: 'Chronic HFrEF/HTN patient scheduled for elective laparoscopic cholecystectomy.',
    answer: 'Continue',
    rationale: 'ALWAYS continue chronic beta-blockers on the morning of surgery to prevent rebound tachycardia/ischemia. (Do NOT initiate high-dose acutely per POISE.)',
    citation: 'ACC/AHA 2024',
  },
  {
    id: 'pq-jardiance',
    drug: 'Empagliflozin (Jardiance) 10 mg daily',
    scenario: 'Type 2 DM patient scheduled for elective right hemicolectomy.',
    answer: 'Hold',
    rationale: 'Hold SGLT2 inhibitors 3 days pre-op (4 days for ertugliflozin) to prevent perioperative euglycemic DKA.',
    citation: 'AHA/ACC 2024 · FDA',
  },
  {
    id: 'pq-lisinopril',
    drug: 'Lisinopril 20 mg daily',
    scenario: 'Taken strictly for essential hypertension; elective total knee arthroplasty.',
    answer: 'Hold',
    rationale: 'Hold ACEi/ARB on the morning of surgery (24h) for HTN to prevent refractory intraoperative hypotension after induction.',
    citation: 'ACC/AHA 2024',
  },
  {
    id: 'pq-atorvastatin',
    drug: 'Atorvastatin 80 mg daily',
    scenario: 'Prior CAD / PAD undergoing elective open femoral-popliteal bypass.',
    answer: 'Continue',
    rationale: 'Continue chronic statin therapy perioperatively — plaque stabilization significantly reduces perioperative MACE.',
    citation: 'ACC/AHA 2024 · SVS',
  },
  {
    id: 'pq-metformin',
    drug: 'Metformin 1,000 mg BID',
    scenario: 'Elective ventral hernia repair with morning NPO status.',
    answer: 'Hold',
    rationale: 'Hold on the morning of surgery; resume post-op once tolerating PO and renal function/eGFR is stable (lactic acidosis precaution).',
    citation: 'ASA / ADA Guidance',
  },
];

export function HoldOrContinueQuiz() {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<'Hold' | 'Continue' | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [done, setDone] = useState(false);

  const current = useMemo(() => QUIZ_ITEMS[index] ?? QUIZ_ITEMS[0], [index]);

  const handlePick = (ans: 'Hold' | 'Continue') => {
    if (picked !== null) return;
    setPicked(ans);
    setScore((prev) => ({
      correct: prev.correct + (ans === current.answer ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  const handleNext = () => {
    if (index + 1 >= QUIZ_ITEMS.length) {
      setDone(true);
    } else {
      setIndex((prev) => prev + 1);
      setPicked(null);
    }
  };

  const handleReset = () => {
    setIndex(0);
    setPicked(null);
    setScore({ correct: 0, total: 0 });
    setDone(false);
  };

  return (
    <section
      id="periop-quiz"
      data-testid="periop-hold-quiz"
      className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-4 dark:border-[#27272A] dark:bg-[#111113] print:hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E4E7] pb-3 dark:border-[#27272A]">
        <div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
            30-Second Pre-OR Micro-Drill
          </div>
          <h3 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
            Hold or Continue? (5-Drug Rapid Fire)
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span
            data-testid="periop-quiz-score"
            className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5]"
          >
            <AnimatedNumber value={score.correct} />/{QUIZ_ITEMS.length}
          </span>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Restart Hold or Continue quiz"
            className="rounded border border-[#E4E4E7] p-1 text-[#52525B] hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:text-[#A1A1AA] dark:hover:border-[#14B8A6]"
          >
            <RotateCcw strokeWidth={1.5} className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {done ? (
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <div className="font-mono text-2xl font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]">
            {score.correct} / {QUIZ_ITEMS.length}
          </div>
          <p className="mt-1 text-xs text-[#52525B] dark:text-[#A1A1AA]">
            Pre-OR clearance drill complete.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-3 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1.5 font-mono text-xs font-medium text-[#18181B] hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5]"
          >
            Run Again
          </button>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
              Drug {index + 1} of {QUIZ_ITEMS.length}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              {current.drug}
            </div>
            <p className="mt-0.5 text-xs text-[#52525B] dark:text-[#A1A1AA]">
              {current.scenario}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(['Hold', 'Continue'] as const).map((opt) => {
              const isPicked = picked === opt;
              const isCorrect = opt === current.answer;
              const show = picked !== null;
              return (
                <button
                  key={opt}
                  type="button"
                  data-testid={`periop-quiz-${opt.toLowerCase()}`}
                  disabled={show}
                  onClick={() => handlePick(opt)}
                  className={cn(
                    'flex items-center justify-center gap-1.5 rounded-md border py-2 font-mono text-xs font-semibold transition-colors duration-150',
                    !show &&
                      'border-[#E4E4E7] bg-[#FAFAFA] text-[#18181B] hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6]',
                    show &&
                      isCorrect &&
                      'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6] dark:bg-[#14B8A6]/15 dark:text-[#5EEAD4]',
                    show &&
                      isPicked &&
                      !isCorrect &&
                      'border-[#DC2626] bg-[#DC2626]/10 text-[#DC2626] dark:border-[#EF4444] dark:bg-[#EF4444]/15 dark:text-[#F87171]',
                    show &&
                      !isCorrect &&
                      !isPicked &&
                      'border-[#E4E4E7] bg-[#FAFAFA] text-[#A1A1AA] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#52525B]'
                  )}
                >
                  <span>{opt}</span>
                  {show && isCorrect && <Check strokeWidth={1.75} className="h-3.5 w-3.5" />}
                  {show && isPicked && !isCorrect && <X strokeWidth={1.75} className="h-3.5 w-3.5" />}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="flex flex-col gap-3 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3 text-xs sm:flex-row sm:items-center sm:justify-between dark:border-[#27272A] dark:bg-[#09090B]">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                  {current.answer} · {current.citation}
                </span>
                <p className="mt-0.5 leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                  {current.rationale}
                </p>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="shrink-0 rounded-md border border-[#0F766E] bg-[#0F766E] px-3 py-1.5 font-mono text-[11px] font-medium text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]"
              >
                {index + 1 >= QUIZ_ITEMS.length ? 'See Score' : 'Next Drug'}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
