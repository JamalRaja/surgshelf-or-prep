export interface IntraopPhotoPin {
  id: string;
  label: string;
  /** X coordinate inside the 1000x625 aligned SVG overlay space */
  x: number;
  /** Y coordinate inside the 1000x625 aligned SVG overlay space */
  y: number;
  isDanger?: boolean;
  pearl: string;
}

export interface IntraopPhotoOverlay {
  id: string;
  label: string;
  tone: 'safe' | 'danger';
  /** SVG polygon points string inside viewBox="0 0 1000 625" */
  points: string;
}

export interface IntraopPhotoConfig {
  imageUrl: string;
  caption: string;
  credit: string;
  pins: IntraopPhotoPin[];
  overlays?: IntraopPhotoOverlay[];
}

export interface SketchfabConfig {
  modelUid: string;
  title: string;
  author: string;
  initialAnnotationsHidden?: boolean;
  structureMap?: Record<string, number>;
}

export interface OpVideoChapter {
  label: string;
  startSec: number;
  endSec?: number;
  pearl: string;
}

export interface OpVideoConfig {
  youtubeId: string;
  title: string;
  source: string;
  chapters: OpVideoChapter[];
}

export interface ProcedureMediaConfig {
  intraopPhoto?: IntraopPhotoConfig;
  sketchfab?: SketchfabConfig;
  opVideo?: OpVideoConfig;
}

export type SurgicalViewportMode = 'photo' | 'model3d' | 'video' | 'schematic';
