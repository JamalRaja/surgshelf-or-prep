import { useState } from 'react';
import { Check, Link2 } from 'lucide-react';
import { toast } from 'sonner';
import { buildAbsoluteUrl } from '../../utils/routes';
import { cn } from '../../lib/cn';

interface CopyLinkButtonProps {
  path: string;
  label?: string;
  iconOnly?: boolean;
  className?: string;
}

export function CopyLinkButton({
  path,
  label = 'Copy Direct Link',
  iconOnly = false,
  className,
}: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const url = buildAbsoluteUrl(path);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success('Direct link copied', { description: url });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        toast.success('Direct link copied', { description: url });
        window.setTimeout(() => setCopied(false), 1800);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex h-8 items-center justify-center gap-1.5 rounded-md border text-xs font-medium transition-colors duration-150',
        iconOnly ? 'w-8 px-0' : 'px-2.5',
        copied
          ? 'border-[#059669] bg-[#059669]/10 text-[#059669] dark:border-[#10B981] dark:text-[#10B981]'
          : 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]',
        className
      )}
    >
      {copied ? (
        <Check strokeWidth={1.5} className="h-4 w-4" />
      ) : (
        <Link2 strokeWidth={1.5} className="h-4 w-4" />
      )}
      {!iconOnly && <span>{copied ? 'Copied' : label}</span>}
    </button>
  );
}
