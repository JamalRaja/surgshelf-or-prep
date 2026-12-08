export type AntiarrhythmicId = 'ia' | 'ib' | 'ic' | 'ii' | 'iii' | 'iv' | 'adenosine';

export type EcgDeltaDirection = 'up' | 'up-strong' | 'down' | 'unchanged' | 'block';

export interface VentricularSimParams {
  phase0DurationMs: number;
  apd90Ms: number;
  restingMv: number;
  peakMv: number;
  qrsMs: number;
  qtMs: number;
}

export interface NodalSimParams {
  mdpMv: number;
  phase4SlopeMvPerSec: number;
  phase0Slope: number;
  prMs: number;
  rrMs: number;
  transientAvBlock?: boolean;
}

export interface AntiarrhythmicEntry {
  id: AntiarrhythmicId;
  shortPill: string;
  classLabel: string;
  agents: string[];
  primaryChannel: string;
  mechanismSummary: string;
  blockedPhaseTag: string;
  apType: 'ventricular' | 'nodal';
  ventricularParams?: VentricularSimParams;
  nodalParams?: NodalSimParams;
  ecgChanges: {
    pr: EcgDeltaDirection;
    qrs: EcgDeltaDirection;
    qt: EcgDeltaDirection;
    hr: EcgDeltaDirection;
  };
  indications: string;
  contraindications: string;
  epPearl: string;
  searchKeywords: string;
}

export const VENTRICULAR_BASELINE: VentricularSimParams = {
  phase0DurationMs: 12,
  apd90Ms: 280,
  restingMv: -90,
  peakMv: 30,
  qrsMs: 85,
  qtMs: 360,
};

export const NODAL_BASELINE: NodalSimParams = {
  mdpMv: -60,
  phase4SlopeMvPerSec: 36,
  phase0Slope: 1.0,
  prMs: 160,
  rrMs: 780,
  transientAvBlock: false,
};

export const ANTIARRHYTHMICS: readonly AntiarrhythmicEntry[] = [
  {
    id: 'ia',
    shortPill: 'IA',
    classLabel: 'Class IA · Moderate Na+ & K+ Blockers',
    agents: ['Procainamide', 'Quinidine', 'Disopyramide'],
    primaryChannel: 'Fast Na+ (INa) + Delayed Rectifier K+ (IKr)',
    mechanismSummary:
      'Moderate Phase 0 upstroke slowing (intermediate dissociation kinetics) plus K+ channel blockade that prolongs Phase 3 repolarization and APD.',
    blockedPhaseTag: 'INa ↓ (Ph 0) · IKr ↓ (Ph 3)',
    apType: 'ventricular',
    ventricularParams: {
      phase0DurationMs: 28,
      apd90Ms: 360,
      restingMv: -90,
      peakMv: 26,
      qrsMs: 115,
      qtMs: 440,
    },
    ecgChanges: {
      pr: 'unchanged',
      qrs: 'up',
      qt: 'up',
      hr: 'unchanged',
    },
    indications:
      'Stable monomorphic VT (Procainamide), pre-excited AFib with WPW (blocks accessory pathway), Brugada syndrome (Quinidine).',
    contraindications:
      'Baseline prolonged QTc (>500 ms), structural heart failure / reduced EF (Disopyramide negative inotropy), myasthenia gravis.',
    epPearl:
      'Procainamide is the drug of choice for hemodynamically stable pre-excited AFib (WPW) — never give AV nodal blockers (Beta-blockers, CCBs, Adenosine, Digoxin) which force conduction down the accessory pathway into VFib.',
    searchKeywords: 'class ia procainamide quinidine disopyramide wpw cinchonism lupus vaughan williams',
  },
  {
    id: 'ib',
    shortPill: 'IB',
    classLabel: 'Class IB · Rapid-Unbinding Na+ Blockers',
    agents: ['Lidocaine', 'Mexiletine'],
    primaryChannel: 'Fast Na+ (INa) — Inactivated-State Selective',
    mechanismSummary:
      'Fastest unbinding kinetics preferentially target depolarized/ischemic ventricular myocardium; shortens Phase 3 repolarization and APD without widening normal QRS.',
    blockedPhaseTag: 'INa (Ischemic) · APD ↓ (Ph 3)',
    apType: 'ventricular',
    ventricularParams: {
      phase0DurationMs: 14,
      apd90Ms: 220,
      restingMv: -90,
      peakMv: 29,
      qrsMs: 85,
      qtMs: 300,
    },
    ecgChanges: {
      pr: 'unchanged',
      qrs: 'unchanged',
      qt: 'down',
      hr: 'unchanged',
    },
    indications:
      'Ischemia-induced ventricular arrhythmias (post-MI VT/VF), refractory VT/VF after Amiodarone, oral chronic VT suppression (Mexiletine).',
    contraindications:
      'Severe SA/AV block without pacemaker, Wolff-Parkinson-White (ineffective in atrial tissue), severe hepatic failure (reduce infusion dose).',
    epPearl:
      'Zero utility for atrial arrhythmias (short atrial APD prevents binding). Watch for CNS toxicity (perioral numbness, tinnitus, slurred speech, seizures) in elderly or liver/CHF patients.',
    searchKeywords: 'class ib lidocaine mexiletine ischemic vt post mi vaughan williams',
  },
  {
    id: 'ic',
    shortPill: 'IC',
    classLabel: 'Class IC · Potent Na+ Blockers',
    agents: ['Flecainide', 'Propafenone'],
    primaryChannel: 'Fast Na+ (INa) — Slowest Dissociation Kinetics',
    mechanismSummary:
      'Markedly depresses Phase 0 upstroke velocity and His-Purkinje conduction (strong use-dependence) with minimal effect on Phase 3 / APD or QT interval.',
    blockedPhaseTag: 'INa ↓↓ (Ph 0) · QRS ↑↑',
    apType: 'ventricular',
    ventricularParams: {
      phase0DurationMs: 56,
      apd90Ms: 280,
      restingMv: -90,
      peakMv: 22,
      qrsMs: 145,
      qtMs: 360,
    },
    ecgChanges: {
      pr: 'up',
      qrs: 'up-strong',
      qt: 'unchanged',
      hr: 'unchanged',
    },
    indications:
      '"Pill-in-the-pocket" cardioversion and rhythm control for paroxysmal AFib/SVT strictly in patients with structurally normal hearts.',
    contraindications:
      'HARD CONTRAINDICATION in structural heart disease, CAD, prior MI, or HFrEF (CAST trial: 2.5x–3x increased sudden cardiac death from proarrhythmic VT).',
    epPearl:
      'Always co-prescribe an AV nodal blocker (beta-blocker/CCB) with Flecainide/Propafenone for AFib—otherwise IC can slow atrial flutter to ~200 bpm and allow dangerous 1:1 AV conduction.',
    searchKeywords: 'class ic flecainide propafenone cast trial pill in the pocket vaughan williams',
  },
  {
    id: 'ii',
    shortPill: 'II',
    classLabel: 'Class II · Beta-1 Adrenergic Blockers',
    agents: ['Metoprolol', 'Esmolol', 'Propranolol'],
    primaryChannel: 'SA/AV Nodal Beta-1 -> cAMP ↓ -> If ↓ & ICa-L ↓',
    mechanismSummary:
      'Decreases nodal cAMP, flattening SA node Phase 4 spontaneous depolarization slope (slower HR) and slowing AV node conduction (longer PR interval).',
    blockedPhaseTag: 'If ↓ (Ph 4) · ICa-L ↓ (AVN)',
    apType: 'nodal',
    nodalParams: {
      mdpMv: -60,
      phase4SlopeMvPerSec: 23,
      phase0Slope: 0.72,
      prMs: 230,
      rrMs: 1080,
      transientAvBlock: false,
    },
    ecgChanges: {
      pr: 'up',
      qrs: 'unchanged',
      qt: 'unchanged',
      hr: 'down',
    },
    indications:
      'First-line rate control in post-op AFib/AFlutter, SVT, post-MI mortality reduction, catecholamine-driven VT/electrical storm.',
    contraindications:
      'Decompensated cardiogenic shock, high-grade AV block (Mobitz II / 3rd-degree), severe bronchospasm (non-selective), pre-excited AFib (WPW).',
    epPearl:
      'Esmolol (t1/2 ~9 min) is ideal in the SICU/OR when rate control is needed in a patient with borderline blood pressure who may not tolerate long-acting Metoprolol.',
    searchKeywords: 'class ii metoprolol esmolol propranolol beta blocker nodal vaughan williams',
  },
  {
    id: 'iii',
    shortPill: 'III',
    classLabel: 'Class III · K+ Channel Blockers',
    agents: ['Amiodarone', 'Sotalol', 'Dofetilide', 'Ibutilide'],
    primaryChannel: 'Delayed Rectifier K+ (IKr)',
    mechanismSummary:
      'Blocks outward K+ repolarizing current during Phase 3, markedly prolonging action potential duration, effective refractory period, and surface QT interval without widening QRS.',
    blockedPhaseTag: 'IKr ↓↓ (Ph 3) · QT ↑↑',
    apType: 'ventricular',
    ventricularParams: {
      phase0DurationMs: 12,
      apd90Ms: 430,
      restingMv: -90,
      peakMv: 30,
      qrsMs: 85,
      qtMs: 510,
    },
    ecgChanges: {
      pr: 'unchanged',
      qrs: 'unchanged',
      qt: 'up-strong',
      hr: 'down',
    },
    indications:
      'Refractory VT/VF (Amiodarone), AFib rhythm/rate control in HFrEF or borderline BP (Amiodarone), pharmacologic cardioversion (Ibutilide).',
    contraindications:
      'Prolonged baseline QTc (>=500 ms) or hypokalemia/hypomagnesemia (high Torsades risk with Sotalol, Dofetilide, Ibutilide); CrCl <20 mL/min (Dofetilide/Sotalol).',
    epPearl:
      'Classic shelf trap: Amiodarone prolongs QTc dramatically yet has a very LOW incidence of Torsades (<1%) because it uniformly prolongs repolarization across myocardial layers—unlike Sotalol and Dofetilide.',
    searchKeywords: 'class iii amiodarone sotalol dofetilide ibutilide potassium torsades vaughan williams',
  },
  {
    id: 'iv',
    shortPill: 'IV',
    classLabel: 'Class IV · Non-DHP Calcium Channel Blockers',
    agents: ['Diltiazem', 'Verapamil'],
    primaryChannel: 'Nodal L-Type Ca2+ (ICa-L)',
    mechanismSummary:
      'Directly blocks L-type calcium channels responsible for nodal Phase 0 depolarization and Phase 4 diastolic depolarization—markedly slowing AV nodal conduction (PR ↑↑).',
    blockedPhaseTag: 'ICa-L ↓↓ (Nodal Ph 0/4)',
    apType: 'nodal',
    nodalParams: {
      mdpMv: -60,
      phase4SlopeMvPerSec: 26,
      phase0Slope: 0.56,
      prMs: 260,
      rrMs: 1020,
      transientAvBlock: false,
    },
    ecgChanges: {
      pr: 'up-strong',
      qrs: 'unchanged',
      qt: 'unchanged',
      hr: 'down',
    },
    indications:
      'Acute rate control in AFib/AFlutter with RVR (preserved EF), SVT prophylaxis, reactive airway disease patients where beta-blockers are avoided.',
    contraindications:
      'HFrEF (EF <40% — negative inotropy worsens heart failure), wide-complex tachycardia / VT (causes refractory shock/arrest), pre-excited AFib (WPW), 2nd/3rd-degree AVB.',
    epPearl:
      'NEVER give IV Diltiazem or Verapamil to an unknown wide-complex tachycardia or a patient with HFrEF (EF <40%)—use Amiodarone or synchronized cardioversion instead.',
    searchKeywords: 'class iv diltiazem verapamil calcium channel blocker ccb nodal vaughan williams',
  },
  {
    id: 'adenosine',
    shortPill: 'Adenosine',
    classLabel: 'Unclassified · A1 Purinergic Receptor Agonist',
    agents: ['Adenosine (Adenocard)'],
    primaryChannel: 'A1 Receptor -> IK-ACh (GIRK) ↑ & ICa-L ↓',
    mechanismSummary:
      'Opens acetylcholine-sensitive K+ channels (hyperpolarizing AV nodal MDP from -60 to -72 mV) while suppressing ICa-L—producing an abrupt, transient complete AV block (t1/2 <10 s).',
    blockedPhaseTag: 'IK-ACh ↑ (Hyperpol) · AV Block',
    apType: 'nodal',
    nodalParams: {
      mdpMv: -72,
      phase4SlopeMvPerSec: 12,
      phase0Slope: 0.5,
      prMs: 240,
      rrMs: 1480,
      transientAvBlock: true,
    },
    ecgChanges: {
      pr: 'block',
      qrs: 'unchanged',
      qt: 'unchanged',
      hr: 'down',
    },
    indications:
      'First-line IV drug for stable regular narrow-complex SVT (AVNRT/AVRT): 6 mg rapid push -> 12 mg; diagnostic unmasking of 2:1 Atrial Flutter.',
    contraindications:
      'Irregular wide-complex tachycardia / pre-excited AFib (WPW), 2nd/3rd-degree AV block, severe active bronchospasm; reduce dose to 3 mg in heart transplant recipients (denervation hypersensitivity).',
    epPearl:
      'Because half-life is <10 seconds, push rapidly via a proximal large-bore IV with an immediate 20 mL saline flush. Blocked by Theophylline/Caffeine; potentiated by Dipyridamole.',
    searchKeywords: 'adenosine adenocard a1 agonist svt avnrt girk hyperpolarization vaughan williams',
  },
] as const;

// ============================================================================
// Mathematical Waveform Evaluators for Synced AP + Surface ECG
// ============================================================================

function gaussian(x: number, mu: number, sigma: number, amp: number): number {
  const z = (x - mu) / sigma;
  return amp * Math.exp(-0.5 * z * z);
}

/**
 * Evaluates Ventricular Myocyte Action Potential (mV) at time tMs in [0, 1000].
 * QRS onset & Phase 0 upstroke are time-locked at t0 = 200 ms.
 * End of Phase 3 repolarization is time-locked to end of T wave at t0 + qtMs.
 */
export function evalVentricularApMv(tMs: number, p: VentricularSimParams): number {
  const t0 = 200;
  if (tMs < t0) return p.restingMv;

  const dt = tMs - t0;
  const p0 = Math.max(8, p.phase0DurationMs);
  const notchEnd = p0 + 24;
  // Tie Phase 3 completion cleanly to QT so End of Phase 3 == End of T wave
  const repolEnd = Math.max(notchEnd + 80, p.qtMs);
  const plateauEnd = notchEnd + (repolEnd - notchEnd) * 0.56;

  // Phase 0: rapid Na+ upstroke
  if (dt <= p0) {
    const u = dt / p0;
    // Smooth S-curve upstroke
    const s = u * u * (3 - 2 * u);
    return p.restingMv + (p.peakMv - p.restingMv) * s;
  }

  // Phase 1: transient outward K+ (Ito) notch from peakMv down to +14 mV
  const plateauStartMv = Math.min(14, p.peakMv - 10);
  if (dt <= notchEnd) {
    const u = (dt - p0) / (notchEnd - p0);
    return p.peakMv - (p.peakMv - plateauStartMv) * (1 - Math.cos(u * Math.PI)) * 0.5;
  }

  // Phase 2: Ca2+ / K+ plateau gently sloping from +14 mV to +2 mV
  const plateauEndMv = 2;
  if (dt <= plateauEnd) {
    const u = (dt - notchEnd) / (plateauEnd - notchEnd);
    return plateauStartMv - (plateauStartMv - plateauEndMv) * Math.pow(u, 1.35);
  }

  // Phase 3: rapid delayed rectifier K+ (IKr/IKs) repolarization back to restingMv
  if (dt <= repolEnd) {
    const u = (dt - plateauEnd) / (repolEnd - plateauEnd);
    const s = u * u * (3 - 2 * u);
    return plateauEndMv + (p.restingMv - plateauEndMv) * s;
  }

  // Phase 4: resting membrane potential
  return p.restingMv;
}

/**
 * Evaluates Synced Surface Lead II ECG (mV) for Ventricular mode at time tMs in [0, 1000].
 * P wave precedes t0 = 200 ms; QRS starts at t0 = 200 ms (width = qrsMs); T wave finishes at t0 + qtMs.
 */
export function evalVentricularEcgMv(tMs: number, p: VentricularSimParams): number {
  const t0 = 200;
  // P wave centered at 105 ms (PR = 160 ms from P onset ~40 ms to QRS onset 200 ms)
  const pWave = gaussian(tMs, 105, 19, 0.16);

  // QRS scaled to p.qrsMs starting at t0 = 200 ms
  const qrsScale = p.qrsMs / 85;
  const rCenter = t0 + 0.44 * p.qrsMs;
  const q = gaussian(tMs, t0 + 0.18 * p.qrsMs, 7 * qrsScale, -0.14);
  const r = gaussian(tMs, rCenter, 11 * qrsScale, 1.2);
  const s = gaussian(tMs, t0 + 0.72 * p.qrsMs, 9 * qrsScale, -0.25);

  // T wave ends right at t0 + p.qtMs (peak ~65 ms before end of T wave)
  const tEnd = t0 + p.qtMs;
  const tPeak = Math.max(t0 + p.qrsMs + 55, tEnd - 68);
  const tSigma = tMs < tPeak ? 38 : 26;
  const tWave = gaussian(tMs, tPeak, tSigma, 0.3);

  return pWave + q + r + s + tWave;
}

/**
 * Evaluates Nodal (SA/AV) Action Potential (mV) at time tMs in [0, 1600].
 * Beat 1 fires around t = 180 ms; Beat 2 fires at 180 + rrMs (or hyperpolarizes & stays below threshold for Adenosine).
 */
export function evalNodalApMv(tMs: number, p: NodalSimParams): number {
  const thresholdMv = -40;
  const peakMv = 12;
  const beat1Peak = 220;
  const apUpDur = Math.round(75 / Math.max(0.4, p.phase0Slope));
  const apDownDur = 150;

  const evalSingleNodalBeat = (tLocal: number): number | null => {
    const startUp = -apUpDur;
    if (tLocal >= startUp && tLocal <= 0) {
      const u = (tLocal - startUp) / apUpDur;
      const s = u * u * (3 - 2 * u);
      return thresholdMv + (peakMv - thresholdMv) * s;
    }
    if (tLocal > 0 && tLocal <= apDownDur) {
      const u = tLocal / apDownDur;
      const s = u * u * (3 - 2 * u);
      return peakMv + (p.mdpMv - peakMv) * s;
    }
    return null;
  };

  // Before Beat 1 upstroke: diastolic Phase 4 rising toward threshold
  const b1Start = beat1Peak - apUpDur;
  if (tMs < b1Start) {
    const dist = b1Start - tMs;
    return Math.max(p.mdpMv, thresholdMv - (dist / 1000) * p.phase4SlopeMvPerSec);
  }

  // Beat 1 active AP
  const b1 = evalSingleNodalBeat(tMs - beat1Peak);
  if (b1 !== null) return b1;

  const b1End = beat1Peak + apDownDur;

  // For Adenosine: transient AV nodal hyperpolarization (-72 mV) failing to reach threshold during the window!
  if (p.transientAvBlock) {
    const dtAfter = tMs - b1End;
    // Slight hyperpolarization dip then very slow recovery staying well below -40 mV threshold
    const dip = -4 * Math.exp(-Math.pow((dtAfter - 260) / 220, 2));
    return Math.min(-52, p.mdpMv + dip + (dtAfter / 1000) * p.phase4SlopeMvPerSec);
  }

  // Normal / Class II / Class IV: Phase 4 diastolic depolarization from mdpMv up to thresholdMv -> Beat 2
  const beat2Peak = beat1Peak + p.rrMs;
  const b2Start = beat2Peak - apUpDur;

  if (tMs < b2Start) {
    const u = Math.max(0, Math.min(1, (tMs - b1End) / Math.max(80, b2Start - b1End)));
    return p.mdpMv + (thresholdMv - p.mdpMv) * u;
  }

  const b2 = evalSingleNodalBeat(tMs - beat2Peak);
  if (b2 !== null) return b2;

  const b2End = beat2Peak + apDownDur;
  const dtAfter2 = tMs - b2End;
  return Math.min(thresholdMv, p.mdpMv + (dtAfter2 / 1000) * p.phase4SlopeMvPerSec);
}

/**
 * Evaluates Synced Surface Lead II ECG (mV) for Nodal mode at time tMs in [0, 1600].
 * Beat 1 P wave at 120 ms, QRS at 120 + prMs; Beat 2 P wave at 120 + rrMs (or 900 ms for Adenosine with dropped QRS!).
 */
export function evalNodalEcgMv(tMs: number, p: NodalSimParams): number {
  const evalBeat = (pCenter: number, conductQrs: boolean): number => {
    const pWave = gaussian(tMs, pCenter, 22, 0.17);
    if (!conductQrs) return pWave;
    const rCenter = pCenter + p.prMs;
    const q = gaussian(tMs, rCenter - 24, 7.5, -0.13);
    const r = gaussian(tMs, rCenter, 11, 1.18);
    const s = gaussian(tMs, rCenter + 25, 9, -0.24);
    const t = gaussian(tMs, rCenter + 215, 36, 0.28);
    return pWave + q + r + s + t;
  };

  if (p.transientAvBlock) {
    // Beat 1 conducts, then Beat 2 P-wave at 860 ms is NON-CONDUCTED (dropped QRS / transient AV pause!)
    return evalBeat(115, true) + evalBeat(860, false) + evalBeat(1420, false);
  }

  const p1 = 115;
  const p2 = p1 + p.rrMs;
  return evalBeat(p1, true) + (p2 < 1560 ? evalBeat(p2, true) : 0);
}

/**
 * Returns contextual phase, ECG segment, and dominant ion channels at scrubber time tMs.
 */
export function describeSyncedTimepoint(
  tMs: number,
  entry: AntiarrhythmicEntry
): {
  vmMv: number;
  apPhase: string;
  ecgSegment: string;
  activeChannels: string;
} {
  if (entry.apType === 'ventricular' && entry.ventricularParams) {
    const p = entry.ventricularParams;
    const vmMv = Math.round(evalVentricularApMv(tMs, p));
    const t0 = 200;
    const p0End = t0 + p.phase0DurationMs;
    const notchEnd = p0End + 24;
    const repolEnd = Math.max(notchEnd + 80, p.qtMs);
    const plateauEnd = notchEnd + (repolEnd - notchEnd) * 0.56;

    if (tMs < t0) {
      return {
        vmMv,
        apPhase: 'Phase 4 Resting',
        ecgSegment: tMs >= 65 && tMs <= 145 ? 'P Wave (Atrial)' : 'PR Segment / Baseline',
        activeChannels: 'IK1 (Inward Rectifier K+)',
      };
    }
    if (tMs <= p0End) {
      return {
        vmMv,
        apPhase: 'Phase 0 Upstroke',
        ecgSegment: 'QRS Complex',
        activeChannels: 'Fast Na+ (INa)',
      };
    }
    if (tMs <= notchEnd) {
      return {
        vmMv,
        apPhase: 'Phase 1 Early Repol',
        ecgSegment: 'QRS -> J Point',
        activeChannels: 'Ito (Transient Outward K+)',
      };
    }
    if (tMs <= plateauEnd) {
      return {
        vmMv,
        apPhase: 'Phase 2 Plateau',
        ecgSegment: 'ST Segment',
        activeChannels: 'ICa-L (Inward) / IKs (Outward)',
      };
    }
    if (tMs <= t0 + repolEnd) {
      return {
        vmMv,
        apPhase: 'Phase 3 Repolarization',
        ecgSegment: 'T Wave (QT)',
        activeChannels: 'IKr / IKs (Delayed Rectifier K+)',
      };
    }
    return {
      vmMv,
      apPhase: 'Phase 4 Resting',
      ecgSegment: 'Isoelectric Diastole',
      activeChannels: 'IK1 + Na+/K+ ATPase',
    };
  }

  const np = entry.nodalParams ?? NODAL_BASELINE;
  const vmMv = Math.round(evalNodalApMv(tMs, np));
  const beat1Peak = 220;
  const apUpDur = Math.round(75 / Math.max(0.4, np.phase0Slope));
  const b1Start = beat1Peak - apUpDur;
  const b1End = beat1Peak + 150;

  if (tMs >= b1Start && tMs <= beat1Peak) {
    return {
      vmMv,
      apPhase: 'Nodal Phase 0 Upstroke',
      ecgSegment: 'PR -> QRS Conduction',
      activeChannels: 'L-Type Ca2+ (ICa-L)',
    };
  }
  if (tMs > beat1Peak && tMs <= b1End) {
    return {
      vmMv,
      apPhase: 'Nodal Phase 3 Repol',
      ecgSegment: 'QRS -> T Wave',
      activeChannels: 'Delayed Rectifier K+ (IK)',
    };
  }
  if (np.transientAvBlock && tMs > b1End) {
    return {
      vmMv,
      apPhase: 'Hyperpolarized (AV Block)',
      ecgSegment: tMs >= 810 && tMs <= 910 ? 'Non-Conducted P Wave' : 'Transient Pause',
      activeChannels: 'IK-ACh (GIRK K+ Efflux ↑)',
    };
  }
  return {
    vmMv,
    apPhase: 'Nodal Phase 4 Funny Current',
    ecgSegment: 'Diastolic R–R Interval',
    activeChannels: 'If (Funny Na+) + T-Type Ca2+',
  };
}
