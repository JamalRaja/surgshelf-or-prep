import type { ProcedureMediaConfig } from './or';

export type {
  IntraopPhotoConfig,
  IntraopPhotoOverlay,
  IntraopPhotoPin,
  OpVideoChapter,
  OpVideoConfig,
  ProcedureMediaConfig,
  SketchfabConfig,
  SurgicalViewportMode,
} from './or';

export type YieldTier = 'High Yield' | 'Medium Yield' | 'Low Yield';

export type SiteOfCare = 'Ambulatory' | 'ED' | 'Inpatient';

export type PhysicianTask = 'Diagnosis' | 'Management';

export type ErrorTag =
  | 'Wrong Sequence'
  | 'Missed Atypical Trap'
  | 'Over-Operated / Wrong Test'
  | 'Knowledge Gap';

export const ERROR_TAGS: readonly ErrorTag[] = [
  'Wrong Sequence',
  'Missed Atypical Trap',
  'Over-Operated / Wrong Test',
  'Knowledge Gap',
] as const;

export interface DistractorOption {
  id: string;
  label: string;
  isCorrect: boolean;
  /** Why this option is a classic NBME distractor (or why it is correct). */
  whyDistractor: string;
  /** Exact clinical scenario where this distractor WOULD be the right answer. */
  whenCorrect: string;
}

export interface DecisionNode {
  id: string;
  stageTitle: string;
  physicianTask: PhysicianTask;
  vignette: string;
  vitals: string;
  exam: string;
  labsOrImaging?: string;
  prompt: string;
  options: DistractorOption[];
  correctExplanation: string;
  /** Concise clinical trigger used to build cloze Anki cards. */
  ankiTrigger: string;
  /** Core next-step/answer phrase cloze-deleted in Anki cards. */
  ankiAnswer: string;
  /** Optional atypical trap note for Anki cloze generation. */
  ankiTrapNote?: string;
}

export interface PimpingQuestion {
  id: string;
  question: string;
  answer: string;
  topicTag: string;
  highYieldRule?: string;
}

export interface PresentationComparison {
  classicTextbook: string[];
  atypicalTraps: string[];
}

export interface ShelfCase {
  id: string;
  title: string;
  yieldTier: YieldTier;
  nbmeWeight: string;
  organSystem: string;
  siteOfCare: SiteOfCare;
  estimatedMinutes: number;
  summary: string;
  ankiTopicTag: string;
  nodes: DecisionNode[];
  presentationComparison: PresentationComparison;
  bottomLinePearl: string;
  goldStandardTest: string;
  definitiveManagement: string;
  orPimpingPearls: PimpingQuestion[];
}

export type HotspotCategory = 'vessel' | 'nerve' | 'duct' | 'triangle' | 'landmark';

export interface SvgHotspot {
  id: string;
  label: string;
  shortLabel: string;
  category: HotspotCategory;
  borders?: string;
  functionDesc: string;
  pimpReason: string;
  injuryDeficit?: string;
}

export interface OperativeStep {
  step: string;
  detail: string;
}

export interface StructureAtRisk {
  structure: string;
  deficit: string;
}

export interface OperativeBlueprint {
  positioning: string;
  antibiotics: string;
  incisionOrPorts: string;
  keySteps: OperativeStep[];
  structuresAtRisk: StructureAtRisk[];
}

export type ProcedureSvgType =
  | 'lapChole'
  | 'inguinalHernia'
  | 'thyroidectomy'
  | 'breastSlnb'
  | 'carotidEndarterectomy'
  | 'avFistula';

export interface HybridPlateHotspot {
  id: string;
  side: 'left' | 'right';
  targetX: number;
  targetY: number;
  preferredY?: number;
  spotlightRadius?: number;
  isRisk?: boolean;
  lines?: [string] | [string, string];
}

export interface HybridPlateOverlay {
  id: string;
  label: string;
  /** SVG path `d` attribute in 840x520 viewBox coordinates */
  d?: string;
  /** SVG polygon `points` attribute in 840x520 viewBox coordinates */
  points?: string;
  badgeX: number;
  badgeY: number;
  tone?: 'teal' | 'amber' | 'crimson';
  defaultVisible?: boolean;
}

export interface HybridPlateConfig {
  assetUrl: string;
  aspectFit?: 'meet' | 'slice';
  compass?: {
    top: string;
    bottom: string;
    left: string;
    right: string;
  };
  hotspots: HybridPlateHotspot[];
  overlays?: HybridPlateOverlay[];
}

export interface OrProcedure {
  id: string;
  name: string;
  shortName: string;
  approach: string;
  category: string;
  durationEstimate: string;
  svgType: ProcedureSvgType;
  svgTitle: string;
  svgSubtitle: string;
  ankiProcedureTag: string;
  hotspots: SvgHotspot[];
  hybridPlate?: HybridPlateConfig;
  media?: ProcedureMediaConfig;
  blueprint: OperativeBlueprint;
  pimpingDeck: PimpingQuestion[];
}

export interface MissedNodeRecord {
  caseId: string;
  nodeId: string;
  selectedOptionId: string;
  errorTag?: ErrorTag;
  timestamp: number;
}

export interface AnsweredNodeRecord {
  caseId: string;
  nodeId: string;
  isCorrect: boolean;
  timestamp: number;
}

export type ThemeMode = 'dark' | 'light';

export interface PersistedState {
  version: 1;
  /** Keyed by `${caseId}::${nodeId}` */
  missedNodes: Record<string, MissedNodeRecord>;
  /** Keyed by `${caseId}::${nodeId}` for NBME ROI accuracy tracking */
  answeredNodes: Record<string, AnsweredNodeRecord>;
  completedCaseIds: string[];
  flaggedCaseIds: string[];
  /** Pimping question IDs flagged from Pre-Scrub OR Prep */
  flaggedPreScrubIds: string[];
  timerEnabled: boolean;
  includeOrPimpingInAnki: boolean;
  includeFlaggedPreScrubInAnki: boolean;
  clearQueueAfterExport: boolean;
  theme: ThemeMode;
  sidebarCollapsed: boolean;
}
