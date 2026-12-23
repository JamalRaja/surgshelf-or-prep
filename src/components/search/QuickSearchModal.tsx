import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  BookOpen,
  Calculator,
  CornerDownLeft,
  Crosshair,
  FileText,
  Pill,
  Scissors,
  Search,
  X,
} from 'lucide-react';
import type { OrProcedure, ShelfCase } from '../../types/clinical';
import {
  SICU_ABBREVIATIONS,
  SICU_CALCULATORS_META,
  SICU_MEDICATIONS,
} from '../../data/sicu';
import {
  POSTOP_CHECKLISTS,
  VASCULAR_ABBREVIATIONS,
  VASCULAR_CALCULATORS_META,
  VASCULAR_MEDICATIONS,
} from '../../data/vascular';
import {
  CUTTING_LENGTH_RULES,
  KNOT_RULES,
  LOOK_ALIKE_GROUPS,
  OR_INSTRUMENTS,
  OR_SUTURES,
} from '../../data/orSurvival';
import { EMPIRIC_REGIMENS, SPECTRUM_MATRIX } from '../../data/antibiotics';
import {
  ACLS_PROTOCOLS,
  STEMI_TERRITORIES,
  TELEMETRY_RHYTHMS,
} from '../../data/telemetryRhythms';
import { ANTIARRHYTHMICS } from '../../data/antiarrhythmics';
import { PERIOP_MEDS } from '../../data/periopMeds';
import { INDUCTION_AND_NMB_AGENTS, OR_EMERGENCIES } from '../../data/anesthesia';
import { ARRHYTHMIA_FLOWCHARTS } from '../../data/imArrhythmias';
import { IM_AP_TEMPLATES, MS3_HP_SKELETON } from '../../data/imTemplates';
import { ELECTROLYTE_RULES } from '../../data/imFluidsLytes';
import { IM_ANTIBIOTICS_MATRIX } from '../../data/imAntibiotics';
import { IM_MEDS_REFERENCE } from '../../data/imMeds';
import { DRAINS_GUIDE } from '../../data/drainsGuide';
import { SURGERY_TEMPLATES } from '../../data/surgeryTemplates';
import { CLINICAL_ITEM_SYNONYMS } from '../../data/searchSynonyms';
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

type SearchResultKind =
  | 'case'
  | 'procedure'
  | 'hotspot'
  | 'sicu-abbrev'
  | 'sicu-med'
  | 'sicu-protocol'
  | 'sicu-calc';

interface SearchItem {
  id: string;
  kind: SearchResultKind;
  title: string;
  subtitle: string;
  badge: string;
  searchPrimary: string;
  searchSecondary: string;
  keywords?: string[];
  targetPath: string;
}

interface SearchResultEntry {
  item: SearchItem;
  matchedSynonym?: string;
}

function normalizeSearchKey(raw: string): string {
  return raw.toLowerCase().replace(/[\s\-./+]+/g, '');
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

    // SICU Abbreviations & Lines
    for (const ab of SICU_ABBREVIATIONS) {
      items.push({
        id: `sicu-abbrev-${ab.id}`,
        kind: 'sicu-abbrev',
        title: `${ab.term} — ${ab.expansion}`,
        subtitle: `SICU · ${ab.category}`,
        badge: 'SICU',
        searchPrimary: `${ab.term} ${ab.expansion} ${(ab.aliases ?? []).join(' ')}`.toLowerCase(),
        searchSecondary: `${ab.category} ${ab.pearl}`.toLowerCase(),
        targetPath: `/sicu?tab=abbrevs&item=${encodeURIComponent(ab.id)}`,
      });
    }

    // Surgical Antibiotics: 14 Spectrum Agents (prioritized for antibiotic brand/generic lookups)
    for (const agent of SPECTRUM_MATRIX) {
      items.push({
        id: `search-${agent.id}`,
        kind: 'sicu-med',
        title: `${agent.name} (${agent.brand})`,
        subtitle: `Surgical Antibiotics · ${agent.drugClass}`,
        badge: 'ABX',
        searchPrimary: `${agent.brand} ${agent.name} ${(agent.aliases ?? []).join(' ')}`.toLowerCase(),
        searchSecondary: `${agent.drugClass} ${agent.surgicalPearl} ${agent.warningTag ?? ''}`.toLowerCase(),
        targetPath: `/antibiotics?tab=spectrum&item=${encodeURIComponent(agent.id)}`,
      });
    }

    // SICU Medications (bidirectional Brand <-> Generic + aliases)
    for (const med of SICU_MEDICATIONS) {
      items.push({
        id: `sicu-med-${med.id}`,
        kind: 'sicu-med',
        title: `${med.brand} (${med.generic})`,
        subtitle: `SICU Meds · ${med.medClass}`,
        badge: 'MED',
        searchPrimary: `${med.brand} ${med.generic} ${(med.aliases ?? []).join(' ')}`.toLowerCase(),
        searchSecondary: `${med.medClass} ${med.pearl}`.toLowerCase(),
        targetPath: `/sicu?tab=meds&item=${encodeURIComponent(med.id)}`,
      });
    }

    // SICU Protocols & BIG 1/2/3 Criteria
    const protocolItems: SearchItem[] = [
      {
        id: 'sicu-proto-big',
        kind: 'sicu-protocol',
        title: 'Brain Injury Guidelines (BIG 1, BIG 2, BIG 3)',
        subtitle: 'SICU Protocols · Traumatic ICH triage (SDH / EDH / IPH / SAH / IVH)',
        badge: 'PROTOCOL',
        searchPrimary: 'big 1 big 2 big 3 big1 big2 big3 brain injury guidelines ich tbi',
        searchSecondary:
          'sdh edh iph sah ivh skull fracture anticoagulation neurosurgery consult repeat head ct keppra seizure prophylaxis',
        targetPath: '/sicu?tab=protocols&item=big-matrix',
      },
      {
        id: 'sicu-proto-fasthug',
        kind: 'sicu-protocol',
        title: 'FAST HUG BID — Daily ICU Rounding Checklist',
        subtitle: 'SICU Protocols · Feeding, Analgesia, Sedation, VTE, HOB, Ulcer, Glycemic, Lines',
        badge: 'PROTOCOL',
        searchPrimary: 'fast hug bid fasthug icu rounding checklist',
        searchSecondary:
          'feeding analgesia sedation thromboembolic vte head of bed hob stress ulcer glycemic spontaneous breathing trial sbt bowel indwelling foley central line de-escalate',
        targetPath: '/sicu?tab=protocols&item=proto-fasthug',
      },
      {
        id: 'sicu-proto-ardsnet',
        kind: 'sicu-protocol',
        title: 'ARDSNet Lung-Protective Ventilation Rules',
        subtitle: 'SICU Protocols · TV 6 mL/kg IBW, Pplat <= 30, SpO2 88-95%',
        badge: 'PROTOCOL',
        searchPrimary: 'ardsnet ards lung protective ventilation pplat peep',
        searchSecondary:
          'tidal volume 6 ml/kg ibw plateau pressure driving pressure permissive hypercapnia prone positioning',
        targetPath: '/sicu?tab=protocols&item=proto-ardsnet',
      },
      {
        id: 'sicu-proto-atls',
        kind: 'sicu-protocol',
        title: 'ATLS Hemorrhagic Shock Classes (I–IV)',
        subtitle: 'SICU Protocols · Blood loss %, HR, BP, pulse pressure, UOP, MTP',
        badge: 'PROTOCOL',
        searchPrimary: 'atls hemorrhagic shock classes class 1 class 2 class 3 class 4',
        searchSecondary:
          'blood loss heart rate blood pressure pulse pressure urine output massive transfusion protocol mtp 1:1:1',
        targetPath: '/sicu?tab=protocols&item=proto-atls',
      },
    ];
    items.push(...protocolItems);

    // SICU Bedside Calculators
    for (const calc of SICU_CALCULATORS_META) {
      items.push({
        id: `sicu-${calc.id}`,
        kind: 'sicu-calc',
        title: calc.title,
        subtitle: `SICU Calculator · ${calc.subtitle}`,
        badge: 'CALC',
        searchPrimary: `${calc.title} ${calc.keywords}`.toLowerCase(),
        searchSecondary: calc.subtitle.toLowerCase(),
        targetPath: `/sicu?tab=calculators&item=${encodeURIComponent(calc.id)}`,
      });
    }

    // Vascular Rounding & Exam (Pulse Exam Grid, SOAP Template, Post-Op Checklists)
    items.push(
      {
        id: 'vasc-pulse-grid',
        kind: 'sicu-protocol',
        title: 'Bilateral Pulse & Doppler Exam Quick-Grid',
        subtitle: 'Vascular Rounding · Fem / Pop / DP / PT copyable pulse exam',
        badge: 'VASC',
        searchPrimary: 'pulse exam doppler grid fem pop dp pt triphasic biphasic monophasic vascular rounding',
        searchSecondary: 'bilateral pulses venous only copy pulse line pre-rounding',
        targetPath: '/vascular?tab=rounding&item=pulse-grid',
      },
      {
        id: 'vasc-soap-template',
        kind: 'sicu-protocol',
        title: '60-Second Vascular Rounding SOAP Template',
        subtitle: 'Vascular Rounding · Copyable attending presentation script',
        badge: 'VASC',
        searchPrimary: 'vascular soap template rounding presentation script',
        searchSecondary: 'id pod overnight events vitals exam labs assessment plan',
        targetPath: '/vascular?tab=rounding&item=soap-template',
      }
    );

    for (const chk of POSTOP_CHECKLISTS) {
      items.push({
        id: `vasc-${chk.id}`,
        kind: 'sicu-protocol',
        title: chk.title,
        subtitle: `Vascular Rounding Checklist · ${chk.subtitle}`,
        badge: 'VASC',
        searchPrimary: `${chk.title} ${chk.subtitle} post-op checklist`.toLowerCase(),
        searchSecondary: chk.items.map((i) => `${i.label} ${i.detail}`).join(' ').toLowerCase(),
        targetPath: `/vascular?tab=rounding&item=${encodeURIComponent(chk.id)}`,
      });
    }

    // Vascular Abbreviations & Conduits
    for (const ab of VASCULAR_ABBREVIATIONS) {
      items.push({
        id: `vasc-abbrev-${ab.id}`,
        kind: 'sicu-abbrev',
        title: `${ab.term} — ${ab.expansion}`,
        subtitle: `Vascular · ${ab.category}`,
        badge: 'VASC',
        searchPrimary: `${ab.term} ${ab.expansion} ${(ab.aliases ?? []).join(' ')}`.toLowerCase(),
        searchSecondary: `${ab.category} ${ab.pearl}`.toLowerCase(),
        targetPath: `/vascular?tab=abbrevs&item=${encodeURIComponent(ab.id)}`,
      });
    }

    // Vascular Medications & Drips
    for (const med of VASCULAR_MEDICATIONS) {
      items.push({
        id: `vasc-med-${med.id}`,
        kind: 'sicu-med',
        title: `${med.brand} (${med.generic})`,
        subtitle: `Vascular Meds · ${med.medClass}`,
        badge: 'VASC MED',
        searchPrimary: `${med.brand} ${med.generic} ${(med.aliases ?? []).join(' ')}`.toLowerCase(),
        searchSecondary: `${med.medClass} ${med.pearl}`.toLowerCase(),
        targetPath: `/vascular?tab=meds&item=${encodeURIComponent(med.id)}`,
      });
    }

    // Vascular Criteria Tables
    items.push(
      {
        id: 'vasc-rutherford-ali',
        kind: 'sicu-protocol',
        title: 'Rutherford Acute Limb Ischemia (ALI) Classification',
        subtitle: 'Vascular Criteria · Class I, IIa, IIb, III triage & management',
        badge: 'CRITERIA',
        searchPrimary: 'rutherford acute limb ischemia ali class i iia iib iii viable threatened irreversible',
        searchSecondary: 'sensory loss muscle weakness arterial venous doppler heparin thrombectomy fasciotomy amputation',
        targetPath: '/vascular?tab=criteria&item=rutherford-ali',
      },
      {
        id: 'vasc-evar-endoleaks',
        kind: 'sicu-protocol',
        title: 'EVAR Endoleak Types (I – V)',
        subtitle: 'Vascular Criteria · Type Ia/Ib, Type II collateral, Type III tear, IV, V',
        badge: 'CRITERIA',
        searchPrimary: 'evar endoleak endoleaks type 1 type 2 type 3 type 4 type 5 ia ib ii iii iv v',
        searchSecondary: 'attachment site ima lumbar collateral graft separation porosity endotension',
        targetPath: '/vascular?tab=criteria&item=evar-endoleaks',
      },
      {
        id: 'vasc-aaa-carotid',
        kind: 'sicu-protocol',
        title: 'AAA Surveillance & Carotid (NASCET) Thresholds',
        subtitle: 'Vascular Criteria · >= 5.5 cm men / >= 5.0 cm women · Symptomatic vs. Asymptomatic ICA',
        badge: 'CRITERIA',
        searchPrimary: 'aaa surveillance repair threshold carotid nascet acas stenosis 5.5 5.0 70%',
        searchSecondary: 'abdominal aortic aneurysm growth symptomatic asymptomatic cea tcar',
        targetPath: '/vascular?tab=criteria&item=aaa-carotid',
      }
    );

    // Vascular Bedside Calculators
    for (const calc of VASCULAR_CALCULATORS_META) {
      items.push({
        id: `vasc-${calc.id}`,
        kind: 'sicu-calc',
        title: calc.title,
        subtitle: `Vascular Calculator · ${calc.subtitle}`,
        badge: 'CALC',
        searchPrimary: `${calc.title} ${calc.keywords}`.toLowerCase(),
        searchSecondary: calc.subtitle.toLowerCase(),
        targetPath: `/vascular?tab=criteria&item=${encodeURIComponent(calc.id)}`,
      });
    }

    // OR Survival: Look-Alike Instrument Pairs
    for (const group of LOOK_ALIKE_GROUPS) {
      items.push({
        id: `orsurv-${group.id}`,
        kind: 'procedure',
        title: group.title,
        subtitle: `OR Survival Look-Alikes · ${group.subtitle}`,
        badge: 'OR SURV',
        searchPrimary: `${group.title} ${group.items.map((i) => i.name).join(' ')}`.toLowerCase(),
        searchSecondary: group.items
          .map((i) => `${i.keyDifferentiator} ${i.primaryUse} ${i.trap ?? ''}`)
          .join(' ')
          .toLowerCase(),
        targetPath: `/or-survival?tab=instruments&item=${encodeURIComponent(group.id)}`,
      });
    }

    // OR Survival: Full Instrument List
    for (const inst of OR_INSTRUMENTS) {
      items.push({
        id: `orsurv-${inst.id}`,
        kind: 'procedure',
        title: inst.name,
        subtitle: `OR Survival · ${inst.category} — ${inst.visualTell}`,
        badge: 'INST',
        searchPrimary: `${inst.name} ${(inst.aliases ?? []).join(' ')}`.toLowerCase(),
        searchSecondary: `${inst.category} ${inst.visualTell} ${inst.primaryUse} ${inst.neverUseOn ?? ''}`.toLowerCase(),
        targetPath: `/or-survival?tab=instruments&item=${encodeURIComponent(inst.id)}`,
      });
    }

    // OR Survival: Suture Cutting Length Rules
    items.push({
      id: 'orsurv-cut-lengths',
      kind: 'sicu-protocol',
      title: 'Suture Cutting Length Rules (Braided 1–2 mm vs. Mono 3–5 mm)',
      subtitle: 'OR Survival · Cut length, buried subcuticular flush, 45° tip mechanics',
      badge: 'SUTURE',
      searchPrimary: 'cut length cutting length suture tail length braided monofilament buried knot',
      searchSecondary: CUTTING_LENGTH_RULES.map(
        (r) => `${r.sutureGroup} ${r.cutLength} ${r.rationale}`
      )
        .join(' ')
        .toLowerCase(),
      targetPath: '/or-survival?tab=sutures&item=suture-cutting-rules',
    });

    // OR Survival: Suture Matrix
    for (const sut of OR_SUTURES) {
      items.push({
        id: `orsurv-${sut.id}`,
        kind: 'sicu-abbrev',
        title: `${sut.brand} (${sut.generic})`,
        subtitle: `OR Survival Sutures · ${sut.absorbable ? 'Absorbable' : 'Non-Absorbable'} ${sut.filament} · Cut ${sut.cutLength}`,
        badge: 'SUTURE',
        searchPrimary: `${sut.brand} ${sut.generic} ${(sut.aliases ?? []).join(' ')}`.toLowerCase(),
        searchSecondary: `${sut.filament} ${sut.absorptionTensile} ${sut.commonSizes} ${sut.bestTissue} ${sut.cutLength}`.toLowerCase(),
        targetPath: `/or-survival?tab=sutures&item=${encodeURIComponent(sut.id)}`,
      });
    }

    // OR Survival: Laparoscopy & Knots/Sterile
    items.push(
      {
        id: 'orsurv-30-scope',
        kind: 'sicu-protocol',
        title: '30° Laparoscope Light-Cord Rule & Camera Driving',
        subtitle: 'OR Survival · Interactive light-cord angle schematic + 5 golden rules',
        badge: 'LAP',
        searchPrimary: '30 degree 30° laparoscope scope light cord camera driving horizon',
        searchSecondary: 'pneumoperitoneum co2 12-15 mmhg veress hasson insufflation shoulder pain',
        targetPath: '/or-survival?tab=laparoscopy&item=lap-30-scope',
      },
      {
        id: 'orsurv-knots-sterile',
        kind: 'sicu-protocol',
        title: 'Surgical Knots, Throw Counts & Sterile Field Checklist',
        subtitle: 'OR Survival · Braided 3–4 vs. Mono 6–8 throws, two-handed tie, sterile zone',
        badge: 'KNOTS',
        searchPrimary: 'knots knot tying throw counts square knot surgeon knot granny knot sterile field double glove',
        searchSecondary: KNOT_RULES.map((k) => `${k.technique} ${k.throwsOrRule} ${k.clinicalPearl}`)
          .join(' ')
          .toLowerCase(),
        targetPath: '/or-survival?tab=knots&item=knots-table',
      },
      {
        id: 'app-about-clinical-spec',
        kind: 'sicu-protocol',
        title: 'About & Clinical Specification',
        subtitle: 'Zero-PHI Privacy · Educational Disclaimer · Install Offline (PWA) · Keyboard Shortcuts · Report Error',
        badge: 'SPEC',
        searchPrimary:
          'about privacy disclaimer install offline pwa keyboard shortcuts report error clinical spec',
        searchSecondary:
          'zero-phi local-first storage mit license github suggest case jamal raja sabiston zollinger sages',
        targetPath: '/about',
      },
      {
        id: 'abx-or-prophylaxis',
        kind: 'sicu-protocol',
        title: 'OR Prophylaxis, SCIP Timing & Intraoperative Redosing',
        subtitle: 'Surgical Antibiotics · <=60 min pre-incision, Cefazolin 2g/3g q4h, Cefoxitin q2h, >1.5L EBL',
        badge: 'ABX',
        searchPrimary:
          'or prophylaxis redosing scip cefazolin redose ancef redose cefoxitin q2h ebl 1500 ml weight based 3g',
        searchSecondary:
          'pre-incision timing 60 min 120 min vancomycin colorectal biliary trauma clean hernia stop 24h drains',
        targetPath: '/antibiotics?tab=prophylaxis&item=or-prophylaxis-scip',
      }
    );

    // Surgical Antibiotics: 8 Empiric Scenarios
    for (const reg of EMPIRIC_REGIMENS) {
      items.push({
        id: `search-${reg.id}`,
        kind: 'sicu-protocol',
        title: reg.scenario,
        subtitle: `Empiric Surgical Abx · ${reg.category}`,
        badge: 'ABX',
        searchPrimary: `${reg.scenario} ${reg.category} ${reg.keywords}`.toLowerCase(),
        searchSecondary: `${reg.firstLine} ${reg.pcnAllergy} ${reg.keyBugs} ${reg.attendingPearl}`.toLowerCase(),
        targetPath: `/antibiotics?tab=empiric&item=${encodeURIComponent(reg.id)}`,
      });
    }

    // ECG & Telemetry: 12 Rhythms
    for (const r of TELEMETRY_RHYTHMS) {
      items.push({
        id: `search-ecg-${r.id}`,
        kind: 'sicu-protocol',
        title: r.name,
        subtitle: `ECG & Telemetry · ${r.category} · HR ${r.hrDisplay} · QRS ${r.qrsDisplay}`,
        badge: 'ECG',
        searchPrimary: `${r.name} ${r.shortName} ${r.category} ecg telemetry rhythm`.toLowerCase(),
        searchSecondary: `${r.criteria.join(' ')} ${r.stableRx} ${r.unstableRx} ${r.attendingPearl}`.toLowerCase(),
        targetPath: `/im/telemetry?tab=drill&item=${encodeURIComponent(r.id)}`,
      });
    }

    // ECG & Telemetry: 6 ACLS & Post-Op Protocols
    for (const proto of ACLS_PROTOCOLS) {
      items.push({
        id: `search-${proto.id}`,
        kind: 'sicu-protocol',
        title: proto.title,
        subtitle: `ACLS & Post-Op Protocol · ${proto.tag}`,
        badge: 'ACLS',
        searchPrimary: `${proto.title} ${proto.tag} acls protocol`.toLowerCase(),
        searchSecondary: `${proto.firstLine} ${proto.unstableAction} ${proto.keyPitfall}`.toLowerCase(),
        targetPath: `/im/telemetry?tab=acls&item=${encodeURIComponent(proto.id)}`,
      });
    }

    // ECG & Telemetry: 5 STEMI Territories + QTc Calculator
    for (const terr of STEMI_TERRITORIES) {
      items.push({
        id: `search-stemi-${terr.id}`,
        kind: 'sicu-protocol',
        title: `STEMI Territory: ${terr.label} (${terr.leadsChip})`,
        subtitle: `12-Lead Localization · ${terr.culpritArtery}`,
        badge: 'STEMI',
        searchPrimary: `stemi ${terr.label} ${terr.leadsChip} ${terr.culpritArtery} 12-lead`.toLowerCase(),
        searchSecondary: `${terr.hemodynamicTrap} ${terr.managementPearl}`.toLowerCase(),
        targetPath: `/im/telemetry?tab=stemi-qtc&item=stemi-${encodeURIComponent(terr.id)}`,
      });
    }

    // ECG & Telemetry: 7 Vaughan Williams Antiarrhythmic Classes & Action Potential
    for (const vw of ANTIARRHYTHMICS) {
      items.push({
        id: `search-vw-${vw.id}`,
        kind: 'sicu-med',
        title: `${vw.shortPill} Antiarrhythmic — ${vw.agents.join(', ')}`,
        subtitle: `Antiarrhythmics & AP · ${vw.primaryChannel}`,
        badge: 'AP/EP',
        searchPrimary: `${vw.shortPill} ${vw.agents.join(' ')} ${vw.searchKeywords} action potential`.toLowerCase(),
        searchSecondary: `${vw.classLabel} ${vw.primaryChannel} ${vw.mechanismSummary} ${vw.indications} ${vw.epPearl}`.toLowerCase(),
        targetPath: `/im/telemetry?tab=antiarrhythmics&item=vw-${encodeURIComponent(vw.id)}`,
      });
    }

    // Perioperative Meds: 20 Classes + PAUSE Protocol
    items.push({
      id: 'search-periop-pause',
      kind: 'sicu-protocol',
      title: 'PAUSE Protocol — DOAC Hold & Warfarin Bridging Matrix',
      subtitle: 'Perioperative Meds · Apixaban, Rivaroxaban, Dabigatran, BRIDGE trial, Stent DAPT',
      badge: 'PERIOP',
      searchPrimary: 'pause protocol doac bridging warfarin bridge trial stent dapt periop meds',
      searchSecondary: 'eliquis xarelto pradaxa apixaban rivaroxaban dabigatran low high bleeding risk',
      targetPath: '/periop-meds?tab=anticoag&item=pause-protocol-table',
    });

    for (const med of PERIOP_MEDS) {
      items.push({
        id: `search-${med.id}`,
        kind: 'sicu-med',
        title: `${med.drugClass} — ${med.holdWindow}`,
        subtitle: `Perioperative Meds · ${med.examples}`,
        badge: 'PERIOP',
        searchPrimary: `${med.examples} ${med.drugClass} ${med.searchKeywords} ${med.holdWindow}`.toLowerCase(),
        searchSecondary: `${med.rationale} ${med.resumeRule} ${med.attendingPearl}`.toLowerCase(),
        targetPath: `/periop-meds?tab=hold-continue&item=${encodeURIComponent(med.id)}`,
      });
    }

    // Anesthesia Essentials: Airway, NPO, Drugs, Local Anesthetics, Neuraxial & OR Emergencies
    items.push(
      {
        id: 'search-anes-npo',
        kind: 'sicu-protocol',
        title: 'ASA NPO Fasting Guidelines (2–4–6–8 Rule)',
        subtitle: 'Anesthesia · 2h clear, 4h breast milk, 6h formula/light meal, 8h heavy meal',
        badge: 'ANES',
        searchPrimary: 'npo guidelines fasting 2 4 6 8 asa clear liquids anesthesia',
        searchSecondary: 'pre-op fasting aspiration breast milk formula fatty meal',
        targetPath: '/anesthesia?tab=airway&item=anes-npo',
      },
      {
        id: 'search-anes-asa',
        kind: 'sicu-protocol',
        title: 'ASA Physical Status Classification (I–VI + E)',
        subtitle: 'Anesthesia · Pre-op surgical risk classification & BMI/MI cutoffs',
        badge: 'ANES',
        searchPrimary: 'asa class physical status asa i ii iii iv v vi emergency modifier',
        searchSecondary: 'bmi 40 recent mi ruptured aaa anesthesia risk',
        targetPath: '/anesthesia?tab=airway&item=anes-asa',
      },
      {
        id: 'search-anes-mallampati',
        kind: 'sicu-protocol',
        title: 'Mallampati (I–IV) & Difficult Airway Predictors',
        subtitle: 'Anesthesia · Thyromental <6 cm, mouth opening <3 cm, neck extension',
        badge: 'ANES',
        searchPrimary: 'mallampati difficult airway lemon thyromental distance intubation',
        searchSecondary: 'soft palate uvula fauces hard palate glidescope',
        targetPath: '/anesthesia?tab=airway&item=anes-mallampati',
      },
      {
        id: 'search-anes-local-calc',
        kind: 'sicu-calc',
        title: 'Local Anesthetic Max-Dose Calculator (Lidocaine & Bupivacaine)',
        subtitle: 'Anesthesia · 4.5/7.0 mg/kg Lidocaine · 2.5/3.0 mg/kg Bupivacaine + volume mL',
        badge: 'CALC',
        searchPrimary: 'lidocaine max dose bupivacaine max dose local anesthetic calculator epi',
        searchSecondary: 'marcaine 300 mg 500 mg 175 mg 225 mg infected tissue acidic pus',
        targetPath: '/anesthesia?tab=local&item=calc-local-anesthetic',
      },
      {
        id: 'search-anes-neuraxial',
        kind: 'sicu-protocol',
        title: 'Spinal vs. Epidural & Post-Dural Puncture Headache (PDPH)',
        subtitle: 'Anesthesia · Subarachnoid vs. epidural space, sympathectomy, blood patch',
        badge: 'ANES',
        searchPrimary: 'spinal vs epidural neuraxial pdph blood patch sympathectomy',
        searchSecondary: 'subarachnoid csf phenylephrine positional headache caffeine',
        targetPath: '/anesthesia?tab=local&item=anes-neuraxial',
      },
      {
        id: 'search-anes-apfel',
        kind: 'sicu-calc',
        title: 'Apfel Score (PONV Risk & Antiemetic Prophylaxis)',
        subtitle: 'Anesthesia · Interactive 4-factor PONV risk (10%–79%) + PACU rescue rule',
        badge: 'ANES',
        searchPrimary: 'apfel score ponv nausea vomiting ondansetron dexamethasone scopolamine',
        searchSecondary: 'female non-smoker motion sickness opioids pacu rescue',
        targetPath: '/anesthesia?tab=emergencies&item=emerg-apfel',
      }
    );

    for (const drug of INDUCTION_AND_NMB_AGENTS) {
      items.push({
        id: `search-${drug.id}`,
        kind: 'sicu-med',
        title: `${drug.name} (${drug.group})`,
        subtitle: `Anesthesia · ${drug.mechanism}`,
        badge: 'ANES',
        searchPrimary: `${drug.name} ${drug.group} anesthesia induction paralytic reversal volatile`.toLowerCase(),
        searchSecondary: `${drug.mechanism} ${drug.keyEffects} ${drug.surgicalPearl} ${drug.warningTag ?? ''}`.toLowerCase(),
        targetPath: `/anesthesia?tab=airway&item=${encodeURIComponent(drug.id)}`,
      });
    }

    for (const em of OR_EMERGENCIES) {
      items.push({
        id: `search-${em.id}`,
        kind: 'sicu-protocol',
        title: em.title,
        subtitle: `OR Emergency · ${em.firstLineTx}`,
        badge: 'CRISIS',
        searchPrimary: `${em.title} ${em.firstLineTx}`.toLowerCase(),
        searchSecondary: `${em.trigger} ${em.earliestSigns} ${em.avoidOrTrap}`.toLowerCase(),
        targetPath: `/anesthesia?tab=emergencies&item=${encodeURIComponent(em.id)}`,
      });
    }

    items.push({
      id: 'search-calc-qtc',
      kind: 'sicu-calc',
      title: 'QTc Calculator (Bazett & Fridericia)',
      subtitle: 'ECG & Telemetry · Torsades risk >=500 ms + QT-prolonging drugs',
      badge: 'CALC',
      searchPrimary: 'qtc calculator bazett fridericia qt interval torsades prolonged qt',
      searchSecondary: 'haloperidol ondansetron zofran amiodarone fluoroquinolone methadone',
      targetPath: '/im/telemetry?tab=stemi-qtc&item=calc-qtc',
    },
    {
      id: 'search-tools-pocket-cards',
      kind: 'sicu-protocol',
      title: 'Printable Pocket Cards (White-Coat Reference Hub)',
      subtitle: 'Tools · 1-page print-optimized clinical cards across Surgery, IM, and shared tools',
      badge: 'TOOLS',
      searchPrimary: 'pocket cards print printable white coat reference pdf offline',
      searchSecondary: 'sicu vascular antibiotics periop meds anesthesia telemetry or survival arrhythmias templates fluids',
      targetPath: '/tools/pocket-cards',
    });

    // Internal Medicine: Arrhythmia Bedside Flowcharts
    for (const fc of ARRHYTHMIA_FLOWCHARTS) {
      items.push({
        id: `search-im-fc-${fc.id}`,
        kind: 'sicu-protocol',
        title: `Flowchart: ${fc.title}`,
        subtitle: `IM Bedside Decision Tree · ${fc.subtitle}`,
        badge: 'IM',
        searchPrimary: `${fc.title} ${fc.shortTitle} ${fc.searchKeywords} ${fc.keyDrugs.join(' ')} flowchart`.toLowerCase(),
        searchSecondary: fc.subtitle.toLowerCase(),
        targetPath: `/im/arrhythmias?tree=${encodeURIComponent(fc.id)}`,
      });
    }

    // Internal Medicine: Problem-Based A&P Templates
    for (const tpl of IM_AP_TEMPLATES) {
      items.push({
        id: `search-im-tpl-${tpl.id}`,
        kind: 'sicu-protocol',
        title: `A&P Template: ${tpl.title}`,
        subtitle: `IM Floor Orders · ${tpl.oneLiner}`,
        badge: 'IM',
        searchPrimary: `${tpl.title} ${tpl.shortTitle} ${tpl.keywords} ${tpl.keyMedications.join(' ')} template`.toLowerCase(),
        searchSecondary: `${tpl.oneLiner} ${tpl.floorOrderHighlights.join(' ')}`.toLowerCase(),
        targetPath: `/im/templates?tab=ap&item=${encodeURIComponent(tpl.id)}`,
      });
    }

    items.push({
      id: 'search-im-hp-skeleton',
      kind: 'sicu-protocol',
      title: 'MS3 Admission H&P Skeleton & Hidden Curriculum',
      subtitle: 'IM Documentation · 5–6 minute oral presentation structure & attending tips',
      badge: 'IM',
      searchPrimary: 'ms3 admission h&p skeleton hp oral presentation hidden curriculum oneliner',
      searchSecondary: MS3_HP_SKELETON.map((s) => s.section).join(' ').toLowerCase(),
      targetPath: '/im/templates?tab=hp',
    });

    // Internal Medicine: Fluids & Electrolyte Repletion
    for (const rule of ELECTROLYTE_RULES) {
      items.push({
        id: `search-im-${rule.id}`,
        kind: 'sicu-protocol',
        title: `${rule.ion} Repletion & Telemetry Thresholds`,
        subtitle: `IM Fluids & Lytes · Target ${rule.targetInpatient} · Tele: ${rule.telemetryThreshold}`,
        badge: 'IM',
        searchPrimary: `${rule.ion} repletion potassium magnesium phosphate kcl mgso4 k-phos na-phos`.toLowerCase(),
        searchSecondary: `${rule.oralOption} ${rule.ivOption} ${rule.clinicalTrap}`.toLowerCase(),
        targetPath: `/im/fluids-lytes?item=${encodeURIComponent(rule.id)}`,
      });
    }

    items.push(
      {
        id: 'search-im-calc-421',
        kind: 'sicu-calc',
        title: '4–2–1 Maintenance IV Fluids Calculator',
        subtitle: 'IM Fluids & Lytes · Hourly & 24h maintenance rate (wt + 40 shortcut)',
        badge: 'CALC',
        searchPrimary: '4-2-1 421 maintenance fluids ivf holiday segar hourly rate',
        searchSecondary: 'weight kg ml/hr ml/day',
        targetPath: '/im/fluids-lytes?item=calc-421',
      },
      {
        id: 'search-im-calc-fwd',
        kind: 'sicu-calc',
        title: 'Free Water Deficit Calculator (Hypernatremia)',
        subtitle: 'IM Fluids & Lytes · TBW * (Na/Target - 1) & 48h correction rate',
        badge: 'CALC',
        searchPrimary: 'free water deficit fwd hypernatremia tbw sodium correction',
        searchSecondary: 'd5w free water cerebral edema 8-10 meq',
        targetPath: '/im/fluids-lytes?item=calc-fwd',
      },
      {
        id: 'search-im-calc-k',
        kind: 'sicu-calc',
        title: 'K+ Repletion Quick Estimator (Rule of Thumb)',
        subtitle: 'IM Fluids & Lytes · ~10 mEq KCl raises serum K+ by ~0.1 mEq/L',
        badge: 'CALC',
        searchPrimary: 'k+ repletion hypokalemia kcl estimator potassium calculator',
        searchSecondary: 'romk magnesium aki ckd',
        targetPath: '/im/fluids-lytes?item=calc-k-replete',
      }
    );

    // Internal Medicine: Empiric Antibiotics Matrix
    for (const row of IM_ANTIBIOTICS_MATRIX) {
      items.push({
        id: `search-${row.id}`,
        kind: 'sicu-protocol',
        title: `IM Abx: ${row.syndrome}`,
        subtitle: `Empiric Antibiotics · ${row.firstLine}`,
        badge: 'IM ABX',
        searchPrimary: `${row.syndrome} ${row.settingTag ?? ''} ${row.keywords} ${row.firstLine}`.toLowerCase(),
        searchSecondary: `${row.likelyPathogens} ${row.pcnAllergyAlt} ${row.pearls}`.toLowerCase(),
        targetPath: `/im/antibiotics?item=${encodeURIComponent(row.id)}`,
      });
    }

    // Internal Medicine: High-Yield Brand <-> Generic & Hold Triggers
    for (const med of IM_MEDS_REFERENCE) {
      items.push({
        id: `search-${med.id}`,
        kind: 'sicu-med',
        title: `${med.brand} ↔ ${med.generic}`,
        subtitle: `IM Meds & Holds · ${med.drugClass}`,
        badge: 'IM MED',
        searchPrimary: `${med.brand} ${med.generic} ${med.drugClass} ${med.keywords}`.toLowerCase(),
        searchSecondary: `${med.holdTriggers} ${med.bedsidePearl}`.toLowerCase(),
        targetPath: `/im/meds?item=${encodeURIComponent(med.id)}`,
      });
    }

    // Internal Medicine: Bedside Acid-Base & Clinical Calculators
    items.push(
      {
        id: 'search-im-calc-ag',
        kind: 'sicu-calc',
        title: 'Anion Gap & Delta-Delta Calculator',
        subtitle: 'IM Calculators · Albumin-corrected AG & mixed acid-base ratio',
        badge: 'CALC',
        searchPrimary: 'anion gap delta delta delta-delta mudpiles metabolic acidosis albumin corrected ag',
        searchSecondary: 'concurrent metabolic alkalosis non-ag rta diarrhea',
        targetPath: '/im/calculators?item=calc-ag',
      },
      {
        id: 'search-im-calc-winters',
        kind: 'sicu-calc',
        title: "Winter's Formula Calculator",
        subtitle: 'IM Calculators · Expected PaCO2 = 1.5 × HCO3 + 8 ± 2',
        badge: 'CALC',
        searchPrimary: 'winters formula winter paco2 respiratory compensation metabolic acidosis',
        searchSecondary: 'salicylate sepsis fatigue airway',
        targetPath: '/im/calculators?item=calc-winters',
      },
      {
        id: 'search-im-calc-cna',
        kind: 'sicu-calc',
        title: 'Corrected Sodium (Glucose) Calculator',
        subtitle: 'IM Calculators · Katz (1.6) & Hillier (2.4) hyperglycemia correction',
        badge: 'CALC',
        searchPrimary: 'corrected sodium na glucose dka hhs katz hillier pseudohyponatremia',
        searchSecondary: 'hyperglycemia 0.9 ns 0.45 ns',
        targetPath: '/im/calculators?item=calc-cna',
      },
      {
        id: 'search-im-calc-cca',
        kind: 'sicu-calc',
        title: 'Corrected Calcium (Albumin) Calculator',
        subtitle: 'IM Calculators · Ca + 0.8 × (4.0 − Albumin)',
        badge: 'CALC',
        searchPrimary: 'corrected calcium ca albumin hypocalcemia hypercalcemia ionized',
        searchSecondary: 'pth qtc malignancy',
        targetPath: '/im/calculators?item=calc-cca',
      },
      {
        id: 'search-im-calc-fena',
        kind: 'sicu-calc',
        title: 'FENa & FEUrea Calculator (AKI)',
        subtitle: 'IM Calculators · Prerenal vs. intrinsic ATN (+ loop diuretic rule)',
        badge: 'CALC',
        searchPrimary: 'fena feurea aki prerenal atn urine na urea fractional excretion',
        searchSecondary: 'lasix diuretics microscopy casts',
        targetPath: '/im/calculators?item=calc-fena',
      },
      {
        id: 'search-im-calc-lights',
        kind: 'sicu-calc',
        title: "Light's Criteria Calculator (Pleural Effusion)",
        subtitle: 'IM Calculators · Exudate vs. transudate protein/LDH ratios',
        badge: 'CALC',
        searchPrimary: 'lights criteria pleural effusion exudate transudate ldh protein',
        searchSecondary: 'empyema malignancy heart failure albumin gradient',
        targetPath: '/im/calculators?item=calc-lights',
      },
      {
        id: 'search-im-calc-wells',
        kind: 'sicu-calc',
        title: 'Wells PE & PERC Rule Calculator',
        subtitle: 'IM Calculators · Pre-test probability, D-dimer, and CTPA pathway',
        badge: 'CALC',
        searchPrimary: 'wells pe perc rule pulmonary embolism d-dimer ctpa dvt',
        searchSecondary: 'hemoptysis immobilization malignancy',
        targetPath: '/im/calculators?item=calc-wells-perc',
      },
      {
        id: 'search-im-calc-chads',
        kind: 'sicu-calc',
        title: 'CHA2DS2-VASc Score Calculator (AFib)',
        subtitle: 'IM Calculators · Stroke risk & DOAC anticoagulation threshold',
        badge: 'CALC',
        searchPrimary: 'cha2ds2-vasc chads2vasc chadsvasc afib stroke anticoagulation doac',
        searchSecondary: 'apixaban rivaroxaban warfarin chf htn diabetes',
        targetPath: '/im/calculators?item=calc-chads',
      }
    );

    // Shared Tool: Lines, Tubes & Drains Guide
    for (const d of DRAINS_GUIDE) {
      items.push({
        id: `search-${d.id}`,
        kind: 'sicu-protocol',
        title: `Drain / Line: ${d.name}`,
        subtitle: `Lines, Tubes & Drains · ${d.mechanism} · 5 AM check & removal criteria`,
        badge: 'TOOLS',
        searchPrimary: `${d.name} ${d.shortTag} ${d.keywords} drain line tube`.toLowerCase(),
        searchSecondary: `${d.redFlagOutput} ${d.removalCriteria} ${d.pearl}`.toLowerCase(),
        targetPath: `/tools/drains?item=${encodeURIComponent(d.id)}`,
      });
    }

    // Surgery Floor Rounding Templates
    for (const tpl of SURGERY_TEMPLATES) {
      items.push({
        id: `search-${tpl.id}`,
        kind: 'sicu-protocol',
        title: `Surgery Template: ${tpl.title}`,
        subtitle: `Floor Documentation · ${tpl.oneLiner}`,
        badge: 'SURG',
        searchPrimary: `${tpl.title} ${tpl.shortTitle} ${tpl.keywords} surgery template`.toLowerCase(),
        searchSecondary: tpl.oneLiner.toLowerCase(),
        targetPath: `/surgery/templates?item=${encodeURIComponent(tpl.id)}`,
      });
    }

    items.push(
      {
        id: 'search-drill-culprit',
        kind: 'sicu-protocol',
        title: 'Spot the Culprit Vessel (30s Micro-Drill)',
        subtitle: 'ECG & Telemetry · Rapid-fire 12-lead ST-elevation vessel quiz',
        badge: 'DRILL',
        searchPrimary: 'spot culprit vessel drill quiz stemi rca lad lcx posterior micro-drill',
        searchSecondary: 'st elevation depression telemetry',
        targetPath: '/im/telemetry?tab=stemi-qtc&item=spot-culprit-drill',
      },
      {
        id: 'search-drill-periop',
        kind: 'sicu-protocol',
        title: 'Hold or Continue? (5-Drug Pre-OR Quiz)',
        subtitle: 'Perioperative Meds · 30s rapid-fire clearance drill with citations',
        badge: 'DRILL',
        searchPrimary: 'hold or continue quiz drill periop pre-op clearance micro-drill',
        searchSecondary: 'metoprolol jardiance lisinopril atorvastatin metformin',
        targetPath: '/periop-meds?tab=hold-continue&item=periop-quiz',
      }
    );

    return items.map((item) => {
      const extraKeywords = CLINICAL_ITEM_SYNONYMS[item.id];
      if (!extraKeywords || extraKeywords.length === 0) return item;
      const merged = item.keywords
        ? Array.from(new Set([...item.keywords, ...extraKeywords]))
        : [...extraKeywords];
      return {
        ...item,
        keywords: merged,
      };
    });
  }, [cases, procedures]);

  const results = useMemo<SearchResultEntry[]>(() => {
    const q = query.trim().toLowerCase();
    const qNorm = normalizeSearchKey(q);
    if (!q) {
      return allItems
        .filter(
          (item) =>
            item.kind === 'case' ||
            item.kind === 'procedure' ||
            item.kind === 'sicu-protocol'
        )
        .slice(0, 14)
        .map((item) => ({ item }));
    }

    const tokens = q.split(/\s+/).filter(Boolean);
    const normTokens = tokens.map(normalizeSearchKey).filter(Boolean);
    const scored: Array<{ item: SearchItem; score: number; matchedSynonym?: string }> = [];

    const SPECIALTY_BADGES = new Set(['ABX', 'PERIOP', 'ANES', 'CRISIS', 'ECG', 'AP/EP', 'HOTSPOT']);

    for (const item of allItems) {
      const titleLower = item.title.toLowerCase();
      const titleNorm = normalizeSearchKey(titleLower);
      const keywords = item.keywords ?? [];
      const kwJoined = keywords.join(' ').toLowerCase();
      const combined = `${titleLower} ${item.subtitle.toLowerCase()} ${item.searchPrimary} ${item.searchSecondary} ${kwJoined}`;
      const combinedNorm = normalizeSearchKey(combined);

      const matchesAllTokens =
        tokens.every((tok) => combined.includes(tok)) ||
        (normTokens.length > 0 && normTokens.every((nt) => combinedNorm.includes(nt)));

      if (!matchesAllTokens) continue;

      let score = 0;

      // 1. Exact & Prefix Title Matches always rank highest
      if (titleLower === q || (qNorm.length >= 2 && titleNorm === qNorm)) {
        score += 300;
      } else if (titleLower.startsWith(q) || (qNorm.length >= 2 && titleNorm.startsWith(qNorm))) {
        score += 220;
      } else if (titleLower.includes(q) || (qNorm.length >= 2 && titleNorm.includes(qNorm))) {
        score += 150;
      }

      // 2. Curated Clinical Synonym / Brand-Name Keyword Matching
      let matchedKeyword: string | undefined;
      for (const kw of keywords) {
        const kwLower = kw.toLowerCase();
        const kwNorm = normalizeSearchKey(kwLower);
        if (kwLower === q || (qNorm.length >= 2 && kwNorm === qNorm)) {
          score += 165;
          matchedKeyword = kw;
          break;
        }
        if (
          kwLower.startsWith(q) ||
          (qNorm.length >= 2 && kwNorm.startsWith(qNorm)) ||
          (qNorm.length >= 3 && kwNorm.includes(qNorm))
        ) {
          if (!matchedKeyword) matchedKeyword = kw;
          score += 95;
        }
      }

      if (item.searchPrimary.includes(q)) score += 55;
      for (const tok of tokens) {
        if (item.searchPrimary.includes(tok)) score += 18;
        else score += 5;
      }

      // Small tie-breaker for dedicated module cards over generic lists when matched via synonym
      if (SPECIALTY_BADGES.has(item.badge) && (matchedKeyword || item.searchPrimary.includes(q))) {
        score += 22;
      }

      // Only show `≈ synonym` hint when the query did NOT already match the visible title
      const titleDirectlyMatched =
        titleLower.includes(q) || (qNorm.length >= 2 && titleNorm.includes(qNorm));
      const matchedSynonym = !titleDirectlyMatched && matchedKeyword ? matchedKeyword : undefined;

      scored.push({ item, score, matchedSynonym });
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 15).map(({ item, matchedSynonym }) => ({ item, matchedSynonym }));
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
        handleSelect(results[activeIndex].item);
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
          placeholder='Search cases, OR Survival, SICU, or Vascular (e.g. "Kelly", "Monocryl", "30 degree", "Cardene", "BIG 2")...'
          aria-label="Quick search cases, OR procedures, OR survival, SICU, and vascular cheatsheet"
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
      <motion.div
        layout
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="max-h-[56vh] overflow-y-auto p-1.5"
      >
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
              Try searching by procedure, anatomy, or SICU reference such as &ldquo;Calot&rdquo;,
              &ldquo;Levophed&rdquo;, &ldquo;Cordis&rdquo;, &ldquo;BIG 2&rdquo;, or
              &ldquo;Parkland&rdquo;.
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
            {results.map(({ item, matchedSynonym }, idx) => {
              const isActive = idx === activeIndex;
              return (
                <motion.li
                  key={item.id}
                  role="option"
                  aria-selected={isActive}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.16, delay: Math.min(idx * 0.018, 0.18) }}
                  className="relative"
                >
                  <button
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleSelect(item)}
                    className={cn(
                      'relative flex w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors duration-150',
                      isActive
                        ? 'text-[#18181B] dark:text-[#F4F4F5]'
                        : 'text-[#52525B] hover:bg-[#FAFAFA] dark:text-[#A1A1AA] dark:hover:bg-[#18181B]/60'
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="quick-search-active-row"
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                        className="absolute inset-0 -z-0 rounded-md bg-[#F4F4F5] dark:bg-[#18181B]"
                      />
                    )}
                    <span
                      className={cn(
                        'relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#27272A] dark:bg-[#09090B]',
                        isActive
                          ? 'border-[#0F766E] text-[#0F766E] dark:border-[#14B8A6] dark:text-[#14B8A6]'
                          : 'text-[#52525B] dark:text-[#A1A1AA]'
                      )}
                    >
                      {item.kind === 'case' ? (
                        <BookOpen strokeWidth={1.5} className="h-3.5 w-3.5" />
                      ) : item.kind === 'procedure' ? (
                        <Scissors strokeWidth={1.5} className="h-3.5 w-3.5" />
                      ) : item.kind === 'hotspot' ? (
                        <Crosshair strokeWidth={1.5} className="h-3.5 w-3.5" />
                      ) : item.kind === 'sicu-med' ? (
                        <Pill strokeWidth={1.5} className="h-3.5 w-3.5" />
                      ) : item.kind === 'sicu-protocol' ? (
                        <FileText strokeWidth={1.5} className="h-3.5 w-3.5" />
                      ) : item.kind === 'sicu-calc' ? (
                        <Calculator strokeWidth={1.5} className="h-3.5 w-3.5" />
                      ) : (
                        <Activity strokeWidth={1.5} className="h-3.5 w-3.5" />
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

                    <div className="flex shrink-0 items-center gap-2">
                      {matchedSynonym && (
                        <span
                          data-testid="matched-synonym-hint"
                          className="rounded border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[10px] text-[#52525B] dark:border-[#27272A] dark:bg-[#09090B] dark:text-[#A1A1AA]"
                        >
                          ≈ {matchedSynonym}
                        </span>
                      )}
                      <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#52525B] dark:text-[#A1A1AA]">
                        {item.badge}
                      </span>
                    </div>
                  </button>
                </motion.li>
              );
            })}
          </ul>
        )}
      </motion.div>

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
