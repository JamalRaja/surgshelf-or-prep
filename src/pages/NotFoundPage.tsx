import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  const location = useLocation();

  return (
    <div
      data-testid="not-found-page"
      className="mx-auto max-w-md py-16 text-center"
    >
      <div className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-6 py-10 dark:border-[#27272A] dark:bg-[#111113]">
        <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
          404 · ROUTE NOT FOUND
        </div>
        <h1 className="mt-2 text-xl font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
          Page Not Found
        </h1>
        <p className="mt-2 font-mono text-xs text-[#52525B] dark:text-[#A1A1AA]">
          {location.pathname}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
          This clinical module or case route does not exist. Use{' '}
          <span className="font-mono">⌘K</span> to search or return to Shelf Algorithms.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0F766E] px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#0D665F] dark:bg-[#14B8A6] dark:text-[#09090B] dark:hover:bg-[#0D9488]"
          >
            <ArrowLeft strokeWidth={1.5} className="h-3.5 w-3.5" />
            <span>Return to Shelf Algorithms</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
