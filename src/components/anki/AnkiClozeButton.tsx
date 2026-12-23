import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { DEFAULT_ANKI_DECK } from '../../config';
import {
  copyTextToClipboard,
  formatAnkiCardsAsPlainText,
  pushCardsToAnkiConnect,
  type AnkiCard,
} from '../../utils/anki';
import { AnimatedCheckmark } from '../motion/MotionPrimitives';
import { cn } from '../../lib/cn';

interface AnkiClozeButtonProps {
  id: string;
  title: string;
  clozeText: string;
  extra?: string;
  tags?: string[];
  label?: string;
  className?: string;
}

export function AnkiClozeButton({
  id,
  title,
  clozeText,
  extra = '',
  tags = ['BladeAndBoards::IM'],
  label = 'Anki',
  className,
}: AnkiClozeButtonProps) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  const handleExport = async () => {
    const card: AnkiCard = {
      id,
      text: clozeText,
      extra,
      tags,
      category: 'pre-scrub',
      sourceLabel: title,
    };

    setStatus('sending');
    try {
      const res = await pushCardsToAnkiConnect(DEFAULT_ANKI_DECK, 'Cloze', [card]);
      setStatus('sent');
      toast.success(
        res.added > 0 ? `Sent "${title}" to Anki` : `Already in Anki deck`,
        { description: `Deck: ${DEFAULT_ANKI_DECK}` }
      );
      window.setTimeout(() => setStatus('idle'), 2000);
    } catch {
      setStatus('idle');
      const plain = formatAnkiCardsAsPlainText([card]);
      toast('Anki Desktop not detected locally', {
        description: 'Open Anki with AnkiConnect to push directly, or copy the cloze card.',
        action: {
          label: 'Copy Cloze',
          onClick: () => {
            void copyTextToClipboard(plain).then((ok) => {
              if (ok) toast.success('Cloze card copied to clipboard');
            });
          },
        },
      });
    }
  };

  return (
    <motion.button
      type="button"
      data-testid={`anki-cloze-${id}`}
      disabled={status === 'sending'}
      whileTap={{ scale: 0.96 }}
      animate={status === 'sent' ? { scale: [1, 1.06, 1] } : { scale: 1 }}
      transition={{ duration: 0.22 }}
      onClick={(e) => {
        e.stopPropagation();
        void handleExport();
      }}
      title={`Send "${title}" cloze pearl to AnkiConnect`}
      className={cn(
        'inline-flex h-7 shrink-0 items-center gap-1 rounded border px-2 font-mono text-[10px] font-medium uppercase tracking-wider transition-colors duration-150 print:hidden',
        status === 'sent'
          ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#14B8A6] dark:bg-[#14B8A6] dark:text-[#09090B]'
          : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#14B8A6]',
        className
      )}
    >
      {status === 'sent' ? (
        <>
          <AnimatedCheckmark className="h-3 w-3" />
          <span>Sent</span>
        </>
      ) : (
        <>
          <Download strokeWidth={1.5} className="h-3 w-3" />
          <span>{status === 'sending' ? '...' : label}</span>
        </>
      )}
    </motion.button>
  );
}
