import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Zap,
} from 'lucide-react';
import {
  ARRHYTHMIA_FLOWCHARTS,
  type FlowchartId,
  type NodeTone,
} from '../data/imArrhythmias';
import { cn } from '../lib/cn';
import { PageHeader } from '../components/layout/PageHeader';
import { ClinicalFooter } from '../components/layout/ClinicalFooter';
import { ImMobileSwitcher } from '../components/layout/ImMobileSwitcher';
import { Tabs, type TabOption } from '../components/ui/tabs';

const VALID_TREES: readonly FlowchartId[] = ['afib-rvr', 'svt-vt', 'brady-avb'];

function parseTree(raw: string | null): FlowchartId {
  if (raw && (VALID_TREES as readonly string[]).includes(raw)) {
    return raw as FlowchartId;
  }
  return 'afib-rvr';
}

function toneBorderClass(tone?: NodeTone): string {
  switch (tone) {
    case 'danger':
      return 'border-[#DC2626]/40 hover:border-[#DC2626] dark:border-[#EF4444]/40 dark:hover:border-[#EF4444]';
    case 'warn':
      return 'border-[#D97706]/40 hover:border-[#D97706] dark:border-[#F59E0B]/40 dark:hover:border-[#F59E0B]';
    case 'safe':
      return 'border-[#0F766E]/40 hover:border-[#0F766E] dark:border-[#14B8A6]/40 dark:hover:border-[#14B8A6]';
    default:
      return 'border-[#E4E4E7] hover:border-[#0F766E] dark:border-[#27272A] dark:hover:border-[#14B8A6]';
  }
}

function badgeToneClass(tone?: NodeTone): string {
  switch (tone) {
    case 'danger':
      return 'border-[#DC2626]/35 bg-[#DC2626]/10 text-[#DC2626] dark:border-[#EF4444]/35 dark:bg-[#EF4444]/15 dark:text-[#F87171]';
    case 'warn':
      return 'border-[#D97706]/35 bg-[#D97706]/10 text-[#D97706] dark:border-[#F59E0B]/35 dark:bg-[#F59E0B]/15 dark:text-[#F59E0B]';
    case 'safe':
      return 'border-[#0F766E]/35 bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6]/35 dark:bg-[#14B8A6]/15 dark:text-[#5EEAD4]';
    default:
      return 'border-[#E4E4E7] bg-[#FAFAFA] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]';
  }
}

export default function ImArrhythmiasPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTreeId = parseTree(searchParams.get('tree'));

  const flowchart = useMemo(
    () =>
      ARRHYTHMIA_FLOWCHARTS.find((f) => f.id === activeTreeId) ??
      ARRHYTHMIA_FLOWCHARTS[0],
    [activeTreeId]
  );

  // Maintain the ordered trail of visited node IDs for step-by-step progression & back navigation
  const [trail, setTrail] = useState<string[]>([flowchart.startNodeId]);

  useEffect(() => {
    setTrail([flowchart.startNodeId]);
  }, [flowchart.id, flowchart.startNodeId]);

  const setActiveTree = (nextTree: FlowchartId) => {
    const next = new URLSearchParams(searchParams);
    next.set('tree', nextTree);
    setSearchParams(next, { replace: true });
  };

  const currentNodeId = trail[trail.length - 1] ?? flowchart.startNodeId;
  const currentNode = flowchart.nodes[currentNodeId] ?? flowchart.nodes[flowchart.startNodeId];

  const handleChoose = (nextNodeId: string) => {
    setTrail((prev) => [...prev, nextNodeId]);
  };

  const handleStepBack = () => {
    setTrail((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  };

  const handleRestart = () => {
    setTrail([flowchart.startNodeId]);
  };

  const tabOptions: TabOption<FlowchartId>[] = ARRHYTHMIA_FLOWCHARTS.map((f) => ({
    value: f.id,
    label: f.shortTitle,
  }));

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-16">
      <ImMobileSwitcher />

      <PageHeader
        eyebrow="INTERNAL MEDICINE · BEDSIDE DECISION TREES"
        title="Arrhythmia Bedside Flowcharts"
        subtitle="Interactive step-by-step pathways for A-Fib with RVR, SVT vs. VT, and Bradycardia / AV blocks — linked directly to telemetry strips and antiarrhythmics."
        printable
        actions={
          <div className="flex items-center gap-2">
            {trail.length > 1 && (
              <button
                type="button"
                onClick={handleStepBack}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6]"
              >
                <ArrowLeft strokeWidth={1.5} className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>
            )}
            <button
              type="button"
              data-testid="flowchart-restart-btn"
              onClick={handleRestart}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-[#FFFFFF] px-2.5 text-xs font-medium text-[#52525B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#18181B] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#F4F4F5]"
            >
              <RotateCcw strokeWidth={1.5} className="h-3.5 w-3.5" />
              <span>Restart</span>
            </button>
          </div>
        }
      />

      <Tabs<FlowchartId>
        options={tabOptions}
        value={activeTreeId}
        onValueChange={setActiveTree}
        ariaLabel="Arrhythmia Flowchart Selector"
      />

      {/* Interactive Step-by-Step Decision Card */}
      <section className="space-y-4 print:hidden">
        {/* Progress Trail */}
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
          {trail.map((nodeId, idx) => {
            const node = flowchart.nodes[nodeId];
            if (!node) return null;
            const isCurrent = idx === trail.length - 1;
            return (
              <div key={`${nodeId}-${idx}`} className="flex items-center gap-1.5">
                {idx > 0 && <span className="text-[#A1A1AA] dark:text-[#52525B]">/</span>}
                <button
                  type="button"
                  onClick={() => setTrail((prev) => prev.slice(0, idx + 1))}
                  className={cn(
                    'rounded border px-2 py-0.5 transition-colors duration-150',
                    isCurrent
                      ? 'border-[#0F766E] bg-[#0F766E]/10 font-semibold text-[#0F766E] dark:border-[#14B8A6] dark:bg-[#14B8A6]/15 dark:text-[#14B8A6]'
                      : 'border-[#E4E4E7] bg-[#FFFFFF] hover:border-[#0F766E] dark:border-[#27272A] dark:bg-[#111113] dark:hover:border-[#14B8A6]'
                  )}
                >
                  {node.stepTag}
                </button>
              </div>
            );
          })}
        </div>

        {/* Active Node Card */}
        <article
          data-testid="flowchart-active-node"
          data-node-id={currentNode.id}
          className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-5 dark:border-[#27272A] dark:bg-[#111113]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
              {currentNode.stepTag}
            </span>
            {currentNode.terminalBadge && (
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider',
                  badgeToneClass(currentNode.tone)
                )}
              >
                {currentNode.tone === 'danger' ? (
                  <AlertTriangle strokeWidth={1.5} className="h-3 w-3" />
                ) : (
                  <CheckCircle2 strokeWidth={1.5} className="h-3 w-3" />
                )}
                <span>{currentNode.terminalBadge}</span>
              </span>
            )}
          </div>

          <h2 className="mt-2 text-lg font-semibold tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
            {currentNode.question}
          </h2>

          {currentNode.context && (
            <p className="mt-1.5 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
              {currentNode.context}
            </p>
          )}

          {/* Action Checklist */}
          {currentNode.actions && currentNode.actions.length > 0 && (
            <ul className="mt-4 space-y-2 border-t border-[#E4E4E7] pt-4 text-sm text-[#18181B] dark:border-[#27272A] dark:text-[#F4F4F5]">
              {currentNode.actions.map((action, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-0.5 shrink-0 font-mono text-[11px] font-semibold tabular-nums text-[#0F766E] dark:text-[#14B8A6]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="leading-relaxed">{action}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Dosing / Orders Box */}
          {currentNode.dosingOrOrders && currentNode.dosingOrOrders.length > 0 && (
            <div className="mt-4 rounded-md border border-[#E4E4E7] bg-[#FAFAFA] p-3.5 dark:border-[#27272A] dark:bg-[#09090B]">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                Key Dosing &amp; Orders
              </div>
              <ul className="mt-1.5 space-y-1 font-mono text-xs text-[#18181B] dark:text-[#F4F4F5]">
                {currentNode.dosingOrOrders.map((line, i) => (
                  <li key={i}>• {line}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Trap Callout */}
          {currentNode.trap && (
            <div className="mt-4 rounded-md border border-[#DC2626]/30 bg-[#DC2626]/5 p-3.5 dark:border-[#EF4444]/30 dark:bg-[#EF4444]/10">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#DC2626] dark:text-[#F87171]">
                <AlertTriangle strokeWidth={1.5} className="h-3.5 w-3.5" />
                <span>High-Yield Clinical Trap</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#18181B] dark:text-[#F4F4F5]">
                {currentNode.trap}
              </p>
            </div>
          )}

          {/* Attending Pearl */}
          {currentNode.pearl && (
            <div className="mt-4 border-l-2 border-[#0F766E] pl-3 dark:border-[#14B8A6]">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
                Bedside Pearl
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                {currentNode.pearl}
              </p>
            </div>
          )}

          {/* Interactive Branch Choices */}
          {currentNode.choices && currentNode.choices.length > 0 && (
            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {currentNode.choices.map((choice) => (
                <button
                  key={choice.nextNodeId}
                  type="button"
                  onClick={() => handleChoose(choice.nextNodeId)}
                  className={cn(
                    'flex items-start justify-between gap-3 rounded-md border bg-[#FAFAFA] p-3.5 text-left transition-colors duration-150 dark:bg-[#09090B]',
                    toneBorderClass(choice.tone)
                  )}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      {choice.label}
                    </div>
                    {choice.detail && (
                      <div className="mt-0.5 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                        {choice.detail}
                      </div>
                    )}
                  </div>
                  <ArrowRight
                    strokeWidth={1.5}
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#14B8A6]"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Node-Specific Telemetry Cross-Links */}
          {currentNode.crossLinks && currentNode.crossLinks.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#E4E4E7] pt-3.5 dark:border-[#27272A]">
              <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                <Zap strokeWidth={1.5} className="h-3 w-3 text-[#0F766E] dark:text-[#14B8A6]" />
                <span>Jump to Telemetry:</span>
              </span>
              {currentNode.crossLinks.map((lnk) => (
                <Link
                  key={lnk.to}
                  to={lnk.to}
                  className="inline-flex items-center gap-1.5 rounded border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1 font-mono text-[11px] font-medium text-[#18181B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#F4F4F5] dark:hover:border-[#14B8A6] dark:hover:text-[#14B8A6]"
                >
                  <span className="text-[10px] uppercase text-[#0F766E] dark:text-[#14B8A6]">
                    {lnk.tag}
                  </span>
                  <span>{lnk.label}</span>
                </Link>
              ))}
            </div>
          )}
        </article>
      </section>

      {/* Complete Pathway Reference (Always visible in Print Pocket Card & compact overview on screen) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F766E] dark:text-[#14B8A6]">
              Quick Reference · {flowchart.shortTitle}
            </div>
            <h3 className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
              {flowchart.title} — All Key Decision Nodes
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5 print:hidden">
            {flowchart.telemetryLinks.map((lnk) => (
              <Link
                key={lnk.to}
                to={lnk.to}
                className="inline-flex items-center gap-1 rounded border border-[#E4E4E7] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[10px] text-[#52525B] transition-colors duration-150 hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#27272A] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:border-[#14B8A6] dark:hover:text-[#14B8A6]"
              >
                <span>{lnk.label}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {Object.values(flowchart.nodes)
            .filter((n) => n.isTerminal)
            .map((node) => (
              <div
                key={node.id}
                style={{ breakInside: 'avoid' }}
                className="rounded-md border border-[#E4E4E7] bg-[#FFFFFF] p-3.5 dark:border-[#27272A] dark:bg-[#111113]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    {node.question}
                  </span>
                  {node.terminalBadge && (
                    <span
                      className={cn(
                        'shrink-0 rounded border px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider',
                        badgeToneClass(node.tone)
                      )}
                    >
                      {node.terminalBadge.split(' ').slice(0, 2).join(' ')}
                    </span>
                  )}
                </div>
                {node.actions && (
                  <ul className="mt-2 space-y-1 text-[11.5px] leading-snug text-[#52525B] dark:text-[#A1A1AA]">
                    {node.actions.slice(0, 3).map((a, idx) => (
                      <li key={idx}>• {a}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
        </div>
      </section>

      <ClinicalFooter />
    </div>
  );
}
