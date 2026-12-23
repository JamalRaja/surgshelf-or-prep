import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Check, MessageSquare, X } from 'lucide-react';
import { toast } from 'sonner';
import { submitPeerFeedback } from '../../utils/feedback';
import { cn } from '../../lib/cn';

interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
}

const SCALE_LABELS: Record<number, string> = {
  1: 'Not helpful',
  2: 'Slightly',
  3: 'Moderate',
  4: 'Very helpful',
  5: 'Essential',
};

export function FeedbackModal({ open, onClose }: FeedbackModalProps) {
  const location = useLocation();
  const [rating, setRating] = useState<number | null>(null);
  const [suggestion, setSuggestion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleClose = () => {
    setSubmitted(false);
    setRating(null);
    setSuggestion('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === null) return;
    setSubmitting(true);
    await submitPeerFeedback({
      rating,
      suggestion,
      route: location.pathname,
    });
    setSubmitting(false);
    setSubmitted(true);
    toast.success('Feedback saved anonymously', {
      description: 'Thank you for helping improve Blade & Boards.',
    });
    window.setTimeout(() => handleClose(), 900);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="feedback-modal-title"
      data-testid="feedback-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/60 p-4 backdrop-blur-[1px] print:hidden"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-5 dark:border-[#27272A] dark:bg-[#111113]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#E4E4E7] pb-3 dark:border-[#27272A]">
          <div>
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
              <MessageSquare strokeWidth={1.5} className="h-3.5 w-3.5" />
              <span>Anonymous Peer Feedback</span>
            </div>
            <h2
              id="feedback-modal-title"
              className="mt-1 text-base font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]"
            >
              Quick Feedback
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close feedback modal"
            className="rounded p-1 text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#F4F4F5]"
          >
            <X strokeWidth={1.5} className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6] dark:bg-[#14B8A6]/15 dark:text-[#14B8A6]">
              <Check strokeWidth={1.75} className="h-5 w-5" />
            </div>
            <p className="mt-3 text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]">
              Recorded locally — thank you.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <div className="text-xs font-medium text-[#18181B] dark:text-[#F4F4F5]">
                1. Did this help prep for a case or rounds?
              </div>
              <div className="mt-2.5 grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    data-testid={`feedback-rating-${n}`}
                    aria-pressed={rating === n}
                    onClick={() => setRating(n)}
                    className={cn(
                      'flex flex-col items-center justify-center rounded-md border py-2 font-mono transition-colors duration-150',
                      rating === n
                        ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
                        : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]'
                    )}
                  >
                    <span className="text-sm font-semibold tabular-nums">{n}</span>
                  </button>
                ))}
              </div>
              {rating !== null && (
                <div className="mt-1.5 font-mono text-[10px] text-[#0F766E] dark:text-[#14B8A6]">
                  {rating}/5 — {SCALE_LABELS[rating]}
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="feedback-suggestion"
                className="block text-xs font-medium text-[#18181B] dark:text-[#F4F4F5]"
              >
                2. What should we add next? <span className="font-normal text-[#52525B] dark:text-[#A1A1AA]">(optional)</span>
              </label>
              <textarea
                id="feedback-suggestion"
                data-testid="feedback-suggestion-input"
                rows={3}
                value={suggestion}
                onChange={(e) => setSuggestion(e.target.value)}
                placeholder="e.g., OB/GYN hub, more GI templates, ABG analyzer... (Zero PHI)"
                className="mt-1.5 w-full rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-2 text-xs text-[#18181B] placeholder-[#A1A1AA] focus:border-[#0F766E] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:placeholder-[#52525B] dark:focus:border-[#14B8A6]"
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="font-mono text-[10px] text-[#52525B] dark:text-[#A1A1AA]">
                Strictly anonymous · Zero PHI
              </span>
              <button
                type="submit"
                data-testid="feedback-submit-btn"
                disabled={rating === null || submitting}
                className="inline-flex h-8 items-center rounded-md border border-[#0F766E] bg-[#0F766E] px-3.5 text-xs font-medium text-white transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]"
              >
                {submitting ? 'Saving...' : 'Send Feedback'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
