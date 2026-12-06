import { useState } from 'react';
import { Check, Link2 } from 'lucide-react';
import { buildAbsoluteUrl } from '../../utils/routes';

interface CopyLinkButtonProps {
  path: string;
  label?: string;
}

export function CopyLinkButton({ path, label = 'Copy Direct Link' }: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const url = buildAbsoluteUrl(path);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers / non-secure contexts
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ring-1 ${
        copied
          ? 'bg-emerald-500/15 text-emerald-700 ring-emerald-500/50 dark:text-emerald-300'
          : 'bg-white text-slate-700 ring-slate-300 hover:border-cyan-500 hover:text-cyan-700 dark:bg-slate-950 dark:text-slate-300 dark:ring-slate-700 dark:hover:text-cyan-200'
      }`}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Link Copied</span>
        </>
      ) : (
        <>
          <Link2 className="h-3.5 w-3.5" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
