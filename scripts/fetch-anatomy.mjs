#!/usr/bin/env node
/**
 * Discovers and downloads verified open-license (CC0 / Public Domain / CC BY 4.0)
 * anatomical SVG illustrations from Wikimedia Commons for every Pre-Scrub OR procedure.
 *
 * Usage:
 *   node scripts/fetch-anatomy.mjs
 *   node scripts/fetch-anatomy.mjs --pick=or-thyroidectomy:1
 *   node scripts/fetch-anatomy.mjs --only=or-carotid-cea --pick=or-carotid-cea:1
 *   node scripts/fetch-anatomy.mjs --omit=or-breast-slnb
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const RAW_DIR = path.join(ROOT, 'scripts', 'raw-anatomy');
const ATTRIBUTIONS_PATH = path.join(ROOT, 'src', 'data', 'or', 'anatomyAttributions.json');

const USER_AGENT =
  'SurgShelfORPrep/1.0 (https://github.com/JamalRaja/surgshelf-or-prep; educational medical study app)';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const PROCEDURE_SEARCH_SPECS = [
  {
    procedureId: 'or-lap-chole',
    name: 'Laparoscopic Cholecystectomy',
    queries: ['biliary gallbladder', 'Biliary system new', 'Illu pancrease'],
    mustMatchAny: ['biliary', 'gallbladder', 'bile', 'pancrease', 'liver'],
    preferTokens: ['biliary system new', 'openstax', 'blausen', 'servier', 'biliary', 'gallbladder'],
    rejectTokens: ['logo', 'icon', 'flag', 'map', 'pinhead', 'cancer', 'ultrasonography', 'gray1095'],
  },
  {
    procedureId: 'or-inguinal-hernia',
    name: 'Inguinal Hernia Repair',
    queries: ['abdominal wall Gray', 'inguinal canal', 'femoral artery'],
    mustMatchAny: ['gray399', 'inguinal', 'abdominal wall', 'thigh arteries', 'femoral'],
    preferTokens: ['gray399', 'inguinal', 'openstax', 'blausen', 'servier', 'thigh'],
    rejectTokens: [
      'logo',
      'icon',
      'flag',
      'coa',
      'pinhead',
      'word cloud',
      'ultrasonography',
      'bosniak',
      'volvulus',
      'cavities',
      'milk lines',
      'circulatory system',
      'lymph node regions',
    ],
  },
  {
    procedureId: 'or-thyroidectomy',
    name: 'Thyroidectomy',
    queries: ['Thyroid system', 'thyroid gland', 'Illu thyroid parathyroid'],
    mustMatchAny: ['thyroid', 'parathyroid'],
    preferTokens: ['thyroid system', 'thyroid gland', 'illu', 'openstax', 'blausen', 'servier'],
    rejectTokens: [
      'hormone',
      'synthesis',
      'radioactivity',
      'prescriptions',
      'costs',
      'pinhead',
      'cytology',
      'aspiration',
      'follicles',
      'icon',
      'logo',
    ],
  },
  {
    procedureId: 'or-breast-slnb',
    name: 'Breast Lumpectomy + SLNB',
    queries: ['breast anatomy', 'Lymph node regions', 'axillary lymph'],
    mustMatchAny: ['breast', 'mammary', 'lymph node'],
    preferTokens: ['openstax', 'blausen', 'servier', 'lymph node regions', 'breast'],
    rejectTokens: [
      'bliss',
      'bosom',
      'gdp',
      'survival-rates',
      'amino acid',
      'ultrasound',
      '202411',
      'logo',
      'icon',
      'pinhead',
      'inherited',
    ],
  },
  {
    procedureId: 'or-carotid-cea',
    name: 'Carotid Endarterectomy (CEA)',
    queries: ['Gray carotid', 'carotid bifurcation'],
    mustMatchAny: ['carotid', 'gray506', 'gray511', 'gray512'],
    preferTokens: ['gray506', 'gray512', 'gray511', 'carotid', 'openstax', 'blausen', 'servier'],
    rejectTokens: [
      'logo',
      'icon',
      'flag',
      'ica',
      'krokodil',
      'circulatory system',
      'heart structures',
      'province',
      'elecciones',
      'covid',
    ],
  },
  {
    procedureId: 'or-av-fistula',
    name: 'AV Fistula Creation',
    queries: ['arteriovenous fistula', 'Illu upper extremity', 'brachial artery'],
    mustMatchAny: ['arteriovenous', 'fistula', 'upper extremity', 'median artery', 'radial', 'brachial'],
    preferTokens: ['arteriovenous graft (en)', 'illu upper extremity', 'median artery', 'openstax', 'blausen', 'servier'],
    rejectTokens: ['logo', 'icon', 'flag', 'map', 'pinhead'],
  },
];

function stripHtml(raw = '') {
  return String(raw)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function isAllowedLicense(licenseShortName = '', licenseUrl = '') {
  const s = `${licenseShortName} ${licenseUrl}`.toLowerCase();
  if (s.includes('by-sa') || s.includes('share-alike') || s.includes('-nc') || s.includes('-nd')) {
    return false;
  }
  if (s.includes('cc0') || s.includes('zero/1.0')) return true;
  if (s.includes('public domain') || /\bpd\b/.test(s) || s.includes('pd-')) return true;
  if (s.includes('cc by 4.0') || s.includes('cc-by-4.0') || s.includes('licenses/by/4.0')) {
    return true;
  }
  return false;
}

async function fetchWithRetry(url, expectJson = true) {
  for (let attempt = 0; attempt < 3; attempt++) {
    await sleep(700 + attempt * 1000);
    const res = await fetch(url, {
      headers: {
        'User-Agent': USER_AGENT,
        Accept: expectJson ? 'application/json' : 'image/svg+xml,*/*',
      },
    });
    const text = await res.text();
    if (res.status === 429 || text.startsWith('You are making too many requests')) {
      console.warn(`  Rate limited by Wikimedia, backing off (attempt ${attempt + 1})...`);
      await sleep(2500 * (attempt + 1));
      continue;
    }
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} for ${url}`);
    }
    if (expectJson) {
      return JSON.parse(text);
    }
    return text;
  }
  throw new Error(`Exhausted retries for ${url}`);
}

async function searchCommonsSvgs(query) {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    generator: 'search',
    gsrnamespace: '6',
    gsrlimit: '25',
    gsrsearch: `${query} filetype:drawing`,
    prop: 'imageinfo',
    iiprop: 'url|mime|size|extmetadata',
  });
  const url = `https://commons.wikimedia.org/w/api.php?${params.toString()}`;
  const data = await fetchWithRetry(url, true);
  return data?.query?.pages ? Object.values(data.query.pages) : [];
}

function scoreCandidate(page, spec) {
  const info = page.imageinfo?.[0];
  if (!info || info.mime !== 'image/svg+xml' || !info.url) return null;

  const meta = info.extmetadata ?? {};
  const licenseShort = stripHtml(meta.LicenseShortName?.value ?? '');
  const licenseUrl = stripHtml(meta.LicenseUrl?.value ?? '');
  if (!isAllowedLicense(licenseShort, licenseUrl)) return null;

  const title = page.title ?? '';
  const artist = stripHtml(meta.Artist?.value ?? meta.Credit?.value ?? 'Unknown');
  const desc = stripHtml(meta.ImageDescription?.value ?? '');
  const hay = `${title} ${artist} ${desc}`.toLowerCase();

  if (spec.rejectTokens.some((tok) => hay.includes(tok))) return null;
  if (!spec.mustMatchAny.some((tok) => hay.includes(tok))) return null;

  let score = 10;
  if (hay.includes('openstax')) score += 45;
  if (hay.includes('blausen') || hay.includes('bruceblaus')) score += 40;
  if (hay.includes('servier')) score += 40;
  if (hay.includes('no labels') || hay.includes('unlabeled') || hay.includes('blank')) score += 35;

  // Strongly prefer English or neutral filenames over localized foreign editions
  if (/[-\s(](ar|ar-p|cs|de|es|fr|ga|he|hr|it|ja|ko|kr|mk|nl|pl|pt|ru|th|tr|uk|zh|ln)[)\s]?\.svg$/i.test(title)) {
    score -= 30;
  } else {
    score += 18;
  }

  for (const tok of spec.preferTokens) {
    if (hay.includes(tok)) score += 12;
  }

  const size = info.size ?? 0;
  if (size < 5000) score -= 30;
  else if (size >= 15000 && size <= 1200000) score += 15;
  else if (size > 2500000) score -= 25;

  return {
    score,
    title: title.replace(/^File:/i, ''),
    sourceUrl:
      info.descriptionurl ??
      `https://commons.wikimedia.org/wiki/${encodeURIComponent(title.replace(/\s+/g, '_'))}`,
    downloadUrl: info.url,
    author: artist || 'Wikimedia Commons Contributor',
    license: licenseShort || 'Open License',
    licenseUrl:
      licenseUrl ||
      (licenseShort.toLowerCase().includes('cc0')
        ? 'https://creativecommons.org/publicdomain/zero/1.0/'
        : licenseShort.toLowerCase().includes('4.0')
          ? 'https://creativecommons.org/licenses/by/4.0/'
          : 'https://creativecommons.org/publicdomain/mark/1.0/'),
    size,
  };
}

function parseArgs() {
  const picks = new Map();
  const omits = new Set();
  let only = null;
  let listOnly = false;
  for (const arg of process.argv.slice(2)) {
    if (arg.startsWith('--pick=')) {
      const [id, idx] = arg.slice(7).split(':');
      picks.set(id, Number(idx) || 0);
    } else if (arg.startsWith('--omit=')) {
      omits.add(arg.slice(7));
    } else if (arg.startsWith('--only=')) {
      only = arg.slice(7);
    } else if (arg === '--list') {
      listOnly = true;
    }
  }
  return { picks, omits, only, listOnly };
}

async function main() {
  fs.mkdirSync(RAW_DIR, { recursive: true });
  const { picks, omits, only, listOnly } = parseArgs();

  let existingAttributions = [];
  if (fs.existsSync(ATTRIBUTIONS_PATH)) {
    try {
      existingAttributions = JSON.parse(fs.readFileSync(ATTRIBUTIONS_PATH, 'utf8'));
    } catch {
      existingAttributions = [];
    }
  }
  const attrMap = new Map(existingAttributions.map((a) => [a.procedureId, a]));

  for (const spec of PROCEDURE_SEARCH_SPECS) {
    if (only && spec.procedureId !== only) continue;
    if (omits.has(spec.procedureId)) {
      attrMap.delete(spec.procedureId);
      const rawPath = path.join(RAW_DIR, `${spec.procedureId}.svg`);
      if (fs.existsSync(rawPath)) fs.unlinkSync(rawPath);
      console.log(`[OMIT] ${spec.procedureId}`);
      continue;
    }

    console.log(`\n=== Searching Wikimedia Commons for ${spec.procedureId} (${spec.name}) ===`);
    const seen = new Map();

    for (const q of spec.queries) {
      try {
        const pages = await searchCommonsSvgs(q);
        for (const p of pages) {
          if (seen.has(p.title)) continue;
          const scored = scoreCandidate(p, spec);
          if (scored) seen.set(p.title, scored);
        }
      } catch (err) {
        console.warn(`  Query failed ("${q}"): ${err.message}`);
      }
    }

    const candidates = [...seen.values()].sort((a, b) => b.score - a.score);
    console.log(`  Found ${candidates.length} verified open-license SVG candidates:`);
    candidates.slice(0, 6).forEach((c, idx) => {
      console.log(
        `    [${idx}] score=${c.score} | ${c.license} | ${(c.size / 1024).toFixed(1)} KB | ${c.title} | by ${c.author.slice(0, 50)}`
      );
    });

    if (listOnly) continue;

    const pickIdx = picks.get(spec.procedureId) ?? 0;
    const chosen = candidates[pickIdx];
    if (!chosen) {
      console.warn(`  No suitable open-license SVG found for ${spec.procedureId} at index ${pickIdx}`);
      continue;
    }

    console.log(`  -> Downloading [${pickIdx}] ${chosen.title}`);
    const svgText = await fetchWithRetry(chosen.downloadUrl, false);
    const outPath = path.join(RAW_DIR, `${spec.procedureId}.svg`);
    fs.writeFileSync(outPath, svgText, 'utf8');

    attrMap.set(spec.procedureId, {
      procedureId: spec.procedureId,
      fileName: `${spec.procedureId}.svg`,
      title: chosen.title,
      author: chosen.author,
      sourceUrl: chosen.sourceUrl,
      license: chosen.license,
      licenseUrl: chosen.licenseUrl,
    });
  }

  if (!listOnly) {
    const ordered = PROCEDURE_SEARCH_SPECS.map((s) => attrMap.get(s.procedureId)).filter(Boolean);
    fs.writeFileSync(ATTRIBUTIONS_PATH, JSON.stringify(ordered, null, 2) + '\n', 'utf8');
    console.log(`\nSaved ${ordered.length} attributions to ${path.relative(ROOT, ATTRIBUTIONS_PATH)}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
