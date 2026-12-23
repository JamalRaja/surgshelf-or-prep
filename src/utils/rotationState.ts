export type RotationId = 'surgery' | 'im';

export interface LastVisitedRoute {
  path: string;
  label: string;
  rotation: RotationId;
  timestamp: number;
}

const ACTIVE_ROTATION_KEY = 'blade_boards_active_rotation_v1';
const LAST_ROUTE_KEY = 'blade_boards_last_route_v1';

export function loadActiveRotation(): RotationId {
  try {
    const raw = localStorage.getItem(ACTIVE_ROTATION_KEY);
    if (raw === 'im' || raw === 'surgery') return raw;
  } catch {
    // ignore storage errors
  }
  return 'surgery';
}

export function saveActiveRotation(rotation: RotationId): void {
  try {
    localStorage.setItem(ACTIVE_ROTATION_KEY, rotation);
  } catch {
    // ignore storage errors
  }
}

export function inferRotationFromPath(pathname: string): RotationId | null {
  if (pathname.startsWith('/im') || pathname.startsWith('/telemetry')) {
    return 'im';
  }
  if (
    pathname.startsWith('/shelf') ||
    pathname.startsWith('/case/') ||
    pathname.startsWith('/or') ||
    pathname.startsWith('/sicu') ||
    pathname.startsWith('/vascular') ||
    pathname.startsWith('/antibiotics') ||
    pathname.startsWith('/surgery') ||
    pathname.startsWith('/analytics')
  ) {
    return 'surgery';
  }
  return null;
}

export function getRouteHumanLabel(pathname: string): string | null {
  if (pathname === '/' || pathname === '/about') return null;
  if (pathname.startsWith('/shelf')) return 'Surgery Shelf Algorithms';
  if (pathname.startsWith('/case/')) return 'Surgery Shelf Case';
  if (pathname.startsWith('/or/')) return 'Pre-Scrub OR Procedure';
  if (pathname === '/or') return 'Pre-Scrub OR Prep';
  if (pathname.startsWith('/or-survival')) return 'OR Survival Manual';
  if (pathname.startsWith('/sicu')) return 'SICU Cheatsheet';
  if (pathname.startsWith('/vascular')) return 'Vascular Cheatsheet';
  if (pathname.startsWith('/antibiotics')) return 'Surgical Antibiotics';
  if (pathname.startsWith('/surgery/templates')) return 'Surgery Floor Templates';
  if (pathname.startsWith('/analytics')) return 'NBME Analytics';
  if (pathname.startsWith('/anesthesia')) return 'Anesthesia Essentials';
  if (pathname.startsWith('/periop-meds')) return 'Perioperative Meds';
  if (pathname.startsWith('/tools/drains')) return 'Lines, Tubes & Drains';
  if (pathname.startsWith('/tools/pocket-cards')) return 'Pocket Cards';
  if (pathname.startsWith('/im/telemetry') || pathname.startsWith('/telemetry')) return 'ECG & Telemetry';
  if (pathname.startsWith('/im/arrhythmias')) return 'Arrhythmia Flowcharts';
  if (pathname.startsWith('/im/templates')) return 'IM A&P Templates';
  if (pathname.startsWith('/im/fluids-lytes')) return 'Fluids & Electrolytes';
  if (pathname.startsWith('/im/antibiotics')) return 'IM Empiric Antibiotics';
  if (pathname.startsWith('/im/meds')) return 'IM Meds & Hold Triggers';
  if (pathname.startsWith('/im/calculators')) return 'IM Clinical Calculators';
  return null;
}

export function loadLastVisitedRoute(): LastVisitedRoute | null {
  try {
    const raw = localStorage.getItem(LAST_ROUTE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LastVisitedRoute>;
    if (
      typeof parsed.path === 'string' &&
      parsed.path.startsWith('/') &&
      parsed.path !== '/' &&
      typeof parsed.label === 'string'
    ) {
      return {
        path: parsed.path,
        label: parsed.label,
        rotation: parsed.rotation === 'im' ? 'im' : 'surgery',
        timestamp: typeof parsed.timestamp === 'number' ? parsed.timestamp : Date.now(),
      };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function saveLastVisitedRoute(pathname: string, search: string, activeRotation: RotationId): void {
  const label = getRouteHumanLabel(pathname);
  if (!label) return;
  const inferred = inferRotationFromPath(pathname) ?? activeRotation;
  const entry: LastVisitedRoute = {
    path: `${pathname}${search}`,
    label,
    rotation: inferred,
    timestamp: Date.now(),
  };
  try {
    localStorage.setItem(LAST_ROUTE_KEY, JSON.stringify(entry));
  } catch {
    // ignore storage errors
  }
}
