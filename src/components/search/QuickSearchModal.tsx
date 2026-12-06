import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, CornerDownLeft, Crosshair, Scissors, Search, X } from 'lucide-react';
import type { OrProcedure, ShelfCase } from '../../types/clinical';
import { getCaseSlug, getProcedureSlug } from '../../utils/routes';
import { CommandDialog } from '../ui/command';
import { Kbd } from '../ui/kbd';
import { cn } from '../../lib/cn';

interface QuickSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  cases: ShelfCase[];
  procedures: OrProcedure[];
  onNavigate: (to: string) => void;
}

type SearchResultKind = 'case' | 'procedure' | 'hotspot';

interface SearchItem {
  id: string;
  kind: SearchResultKind;
  title: string;
  subtitle: string;
  badge: string;
  searchPrimary: string;
  searchSecondary: string;
  targetPath: string;
}

export function QuickSearchModal({
  isOpen,
  onClose,
  cases,
  procedures,
  onNavigate,
}: QuickSearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const allItems = useMemo<SearchItem[]>(() => {
    const items: SearchItem[] = [];

    for (const c of cases) {
      items.push({
        id: `case-${c.id}`,
        kind: 'case',
        title: c.title,
        subtitle: `${c.organSystem} · ${c.siteOfCare} · ${c.yieldTier}`,
        badge: 'CASE',
        searchPrimary: `${c.title} ${c.organSystem}`.toLowerCase(),
        searchSecondary: [
          c.nbmeWeight,
          c.summary,
          c.bottomLinePearl,
          ...c.presentationComparison.atypicalTraps,
        ]
          .join(' ')
          .toLowerCase(),
        targetPath: `/case/${getCaseSlug(c)}`,
      });
    }

    for (const p of procedures) {
      const slug = getProcedureSlug(p);
      items.push({
        id: `proc-${p.id}`,
        kind: 'procedure',
        title: p.name,
        subtitle: `${p.approach} · ${p.category}`,
        badge: 'OR',
        searchPrimary: `${p.name} ${p.shortName} ${p.category}`.toLowerCase(),
        searchSecondary: [
          p.approach,
          p.svgTitle,
          ...p.blueprint.structuresAtRisk.map((s) => `${s.structure} ${s.deficit}`),
        ]
          .join(' ')
          .toLowerCase(),
        targetPath: `/or/${slug}`,
      });

      for (const h of p.hotspots) {
        items.push({
          id: `hotspot-${p.id}-${h.id}`,
          kind: 'hotspot',
          title: h.label,
          subtitle: `${p.shortName} · ${h.category.toUpperCase()}`,
          badge: 'HOTSPOT',
          searchPrimary: `${h.label} ${h.shortLabel}`.toLowerCase(),
          searchSecondary: [
            p.name,
            p.shortName,
            h.borders ?? '',
            h.functionDesc,
            h.pimpReason,
            h.injuryDeficit ?? '',
          ]
            .join(' ')
            .toLowerCase(),
          targetPath: `/or/${slug}?hotspot=${encodeURIComponent(h.id)}`,
        });
      }
    }

    return items;
  }, [cases, procedures]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return allItems.filter((item) => item.kind !== 'hotspot').slice(0, 12);
    }

    const tokens = q.split(/\s+/).filter(Boolean);
    const scored: Array<{ item: SearchItem; score: number }> = [];

    for (const item of allItems) {
      const combined = `${item.searchPrimary} ${item.searchSecondary}`;
      if (!tokens.every((tok) => combined.includes(tok))) continue;

      let score = 0;
      if (item.title.toLowerCase().includes(q)) score += 100;
      if (item.title.toLowerCase().startsWith(q)) score += 40;
      if (item.searchPrimary.includes(q)) score += 60;
      for (const tok of tokens) {
        if (item.searchPrimary.includes(tok)) score += 20;
        else score += 5;
      }
      if (item.kind === 'hotspot' && item.searchPrimary.includes(q)) score += 25;

      scored.push({ item, score });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 15).map((s) => s.item);
  }, [allItems, query]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    itemRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  const handleSelect = (item: SearchItem) => {
    onNavigate(item.targetPath);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          results.length > 0 ? (prev - 1 + results.length) % results.length : 0
        );
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        handleSelect(results[activeIndex]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, results, activeIndex]);

  return (
    <CommandDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      ariaLabel="Global Quick Search"
    >
      {/* Search Input */}
      <div className="flex items-center gap-3 border-b border-[#E4E4E7] px-4 py-3 dark:border-[#27272A]">
        <Search
          strokeWidth={1.5}
          className="h-4 w-4 shrink-0 text-[#52525B] dark:text-[#A1A1AA]"
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder='Search cases, OR procedures, or anatomy (e.g. "Calot", "Hesselbach", "RLN")...'
          aria-label="Quick search cases, procedures, and anatomical hotspots"
          className="w-full bg-transparent text-sm text-[#18181B] placeholder-[#A1A1AA] focus:outline-none dark:text-[#F4F4F5] dark:placeholder-[#52525B]"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick search"
          className="rounded p-1 text-[#52525B] transition-colors duration-150 hover:bg-[#F4F4F5] hover:text-[#18181B] dark:text-[#A1A1AA] dark:hover:bg-[#18181B] dark:hover:text-[#F4F4F5]"
        >
          <X strokeWidth={1.5} className="h-4 w-4" />
        </button>
      </div>

      {/* Results OR Designed Empty State */}
      <div className="max-h-[56vh] overflow-y-auto p-1.5">
        {results.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
            <Search
              strokeWidth={1.5}
              className="h-6 w-6 text-[#A1A1AA] dark:text-[#52525B]"
            />
            <p className="mt-3 text-sm font-medium text-[#18181B] dark:text-[#F4F4F5]">
              No matches for &ldquo;{query}&rdquo;
            </p>
            <p className="mt-1 max-w-xs text-xs text-[#52525B] dark:text-[#A1A1AA]">
              Try searching by procedure, organ system, or anatomical landmark such as
              &ldquo;Calot&rdquo;, &ldquo;Hesselbach&rdquo;, or &ldquo;RLN&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('Calot');
                inputRef.current?.focus();
              }}
              className="mt-4 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] px-3 py-1.5 text-xs font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6] dark:hover:text-[#14B8A6]"
            >
              Search &ldquo;Calot&rdquo;
            </button>
          </div>
        ) : (
          <ul role="listbox" className="space-y-0.5">
            {results.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <li key={item.id} role="option" aria-selected={isActive}>
                  <button
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleSelect(item)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors duration-150',
                      isActive
                        ? 'bg-[#F4F4F5] text-[#18181B] dark:bg-[#18181B] dark:text-[#F4F4F5]'
                        : 'text-[#52525B] hover:bg-[#FAFAFA] dark:text-[#A1A1AA] dark:hover:bg-[#18181B]/60'
                    )}
                  >
                    <span
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#09090B]',
                        isActive
                          ? 'border-[#0F766E] text-[#0F766E] dark:border-[#14B8A6] dark:text-[#14B8A6]'
                          : 'text-[#52525B] dark:text-[#A1A1AA]'
                      )}
                    >
                      {item.kind === 'case' ? (
                        <BookOpen strokeWidth={1.5} className="h-3.5 w-3.5" />
                      ) : item.kind === 'procedure' ? (
                        <Scissors strokeWidth={1.5} className="h-3.5 w-3.5" />
                      ) : (
                        <Crosshair strokeWidth={1.5} className="h-3.5 w-3.5" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] font-medium text-[#18181B] dark:text-[#F4F4F5]">
                        {item.title}
                      </div>
                      <div className="truncate font-mono text-[11px] text-[#52525B] dark:text-[#A1A1AA]">
                        {item.subtitle}
                      </div>
                    </div>

                    <span className="shrink-0 font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                      {item.badge}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Footer legend */}
      <div className="flex items-center justify-between border-t border-[#E4E4E7] bg-[#FAFAFA] px-4 py-2 text-[11px] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd>
            <span>navigate</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Kbd>
              <CornerDownLeft strokeWidth={1.5} className="h-3.5 w-3.5" />
            </Kbd>
            <span>open</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Kbd>Esc</Kbd>
            <span>close</span>
          </span>
        </div>
        <span className="font-mono tabular-nums">{results.length} results</span>
      </div>
    </CommandDialog>
  );
}
