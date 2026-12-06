import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, CornerDownLeft, Crosshair, Scissors, Search, X } from 'lucide-react';
import type { OrProcedure, ShelfCase } from '../../types/clinical';
import { getCaseSlug, getProcedureSlug } from '../../utils/routes';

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

  // Build unified index across cases, procedures, and individual SVG hotspots
  const allItems = useMemo<SearchItem[]>(() => {
    const items: SearchItem[] = [];

    for (const c of cases) {
      items.push({
        id: `case-${c.id}`,
        kind: 'case',
        title: c.title,
        subtitle: `${c.organSystem} · ${c.siteOfCare} · ${c.yieldTier}`,
        badge: 'Shelf Case',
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
        badge: 'OR Procedure',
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
          subtitle: `${p.shortName} SVG Hotspot · ${h.category}`,
          badge: 'SVG Hotspot',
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
      // Show compact overview when query is empty (cases + procedures first)
      return allItems.filter((item) => item.kind !== 'hotspot').slice(0, 12);
    }

    const tokens = q.split(/\s+/).filter(Boolean);
    const scored: Array<{ item: SearchItem; score: number }> = [];

    for (const item of allItems) {
      const combined = `${item.searchPrimary} ${item.searchSecondary}`;
      const allMatch = tokens.every((tok) => combined.includes(tok));
      if (!allMatch) continue;

      let score = 0;
      if (item.title.toLowerCase().includes(q)) score += 100;
      if (item.title.toLowerCase().startsWith(q)) score += 40;
      if (item.searchPrimary.includes(q)) score += 60;
      for (const tok of tokens) {
        if (item.searchPrimary.includes(tok)) score += 20;
        else score += 5;
      }
      // Slightly prefer hotspots when user searches an exact anatomic landmark like "Calot" or "Hesselbach"
      if (item.kind === 'hotspot' && item.searchPrimary.includes(q)) score += 25;

      scored.push({ item, score });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 15).map((s) => s.item);
  }, [allItems, query]);

  // Reset state & autofocus on open
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [isOpen]);

  // Keep activeIndex in bounds when results change
  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // Scroll highlighted result into view
  useEffect(() => {
    const el = itemRefs.current[activeIndex];
    if (el) {
      el.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex]);

  const handleSelect = (item: SearchItem) => {
    onNavigate(item.targetPath);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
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
  }, [isOpen, results, activeIndex, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global Quick Search"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 p-4 pt-[10vh] backdrop-blur-sm dark:bg-black/75"
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        {/* Input Row */}
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
          <Search className="h-5 w-5 shrink-0 text-cyan-600 dark:text-cyan-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Search cases, OR procedures, or SVG hotspots (e.g. "Calot", "Hesselbach", "RLN")...'
            aria-label="Quick search cases, procedures, and anatomical hotspots"
            className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder-slate-500"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick search"
            className="rounded-lg p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-[58vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center text-xs text-slate-500 dark:text-slate-400">
              No Shelf cases, OR procedures, or anatomical hotspots matched &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <ul className="space-y-1" role="listbox">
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
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                        isActive
                          ? 'bg-cyan-50 text-slate-900 ring-1 ring-cyan-500/40 dark:bg-cyan-500/15 dark:text-white'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          item.kind === 'case'
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                            : item.kind === 'procedure'
                              ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                              : 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300'
                        }`}
                      >
                        {item.kind === 'case' ? (
                          <BookOpen className="h-4 w-4" />
                        ) : item.kind === 'procedure' ? (
                          <Scissors className="h-4 w-4" />
                        ) : (
                          <Crosshair className="h-4 w-4" />
                        )}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold">{item.title}</div>
                        <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {item.subtitle}
                        </div>
                      </div>

                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {item.badge}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer keyboard legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-2 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-950/80 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                ↑↓
              </kbd>
              navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="inline-flex items-center rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                <CornerDownLeft className="h-2.5 w-2.5" />
              </kbd>
              jump
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                Esc
              </kbd>
              close
            </span>
          </div>
          <span>{results.length} matches</span>
        </div>
      </div>
    </div>
  );
}
