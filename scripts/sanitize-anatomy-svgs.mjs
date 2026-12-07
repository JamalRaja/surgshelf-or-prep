#!/usr/bin/env node
/**
 * Sanitizes raw Wikimedia Commons anatomical SVGs in scripts/raw-anatomy/
 * into clean, unlabeled, transparent, responsive plates in public/anatomy/.
 *
 * - Strips <text>, <tspan>, <flowRoot>, <title>, <desc>, <metadata>
 * - Removes standalone callout/leader-line groups & thin black straight leader lines/arrows
 * - Removes solid white background <rect> elements for Light/Dark mode transparency
 * - Guarantees a numeric viewBox and removes fixed width/height attributes
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const RAW_DIR = path.join(ROOT, 'scripts', 'raw-anatomy');
const OUT_DIR = path.join(ROOT, 'public', 'anatomy');

const CALLOUT_ID_RE =
  /(?:^|[_\-\s])(labels?|texts?|callouts?|arrows?|leader[_\-\s]?lines?|lines?|legends?|numbers?|annotations?|captions?|pointers?|markers?|letters?)(?:$|[_\-\s\d])/i;

function parseNumericDim(raw) {
  if (!raw) return null;
  const m = String(raw).trim().match(/^([\d.]+)\s*(px|pt|mm|cm|in)?$/i);
  if (!m) return null;
  const val = parseFloat(m[1]);
  if (!Number.isFinite(val) || val <= 0) return null;
  const unit = (m[2] || 'px').toLowerCase();
  if (unit === 'pt') return val * 1.3333;
  if (unit === 'mm') return val * 3.7795;
  if (unit === 'cm') return val * 37.795;
  if (unit === 'in') return val * 96;
  return val;
}

function getEffectiveStyle($el, prop) {
  const direct = $el.attr(prop);
  if (direct) return direct.trim().toLowerCase();
  const style = $el.attr('style') || '';
  const re = new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([^;]+)`, 'i');
  const m = style.match(re);
  return m ? m[1].trim().toLowerCase() : '';
}

function isWhiteColor(val) {
  if (!val) return false;
  const v = val.replace(/\s+/g, '').toLowerCase();
  return (
    v === '#fff' ||
    v === '#ffffff' ||
    v === 'white' ||
    v === 'rgb(255,255,255)' ||
    v === 'rgb(100%,100%,100%)' ||
    v === '#fefefe' ||
    v === '#fdfdfd'
  );
}

function isDarkLineStroke(val) {
  if (!val || val === 'none') return false;
  const v = val.replace(/\s+/g, '').toLowerCase();
  if (
    v === 'black' ||
    v === '#000' ||
    v === '#000000' ||
    v === '#111' ||
    v === '#111111' ||
    v === '#222' ||
    v === '#222222' ||
    v === '#231f20' ||
    v === '#333' ||
    v === '#333333' ||
    v === '#1a1a1a' ||
    v === 'rgb(0,0,0)'
  ) {
    return true;
  }
  const hex = v.match(/^#([0-9a-f]{6})$/);
  if (hex) {
    const r = parseInt(hex[1].slice(0, 2), 16);
    const g = parseInt(hex[1].slice(2, 4), 16);
    const b = parseInt(hex[1].slice(4, 6), 16);
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    // Neutral dark grey/black
    if (max <= 110 && max - min <= 20) return true;
  }
  return false;
}

function isSimpleStraightPath(d = '') {
  const cleaned = d.trim();
  if (!cleaned) return false;
  // Contains curves (C, S, Q, T, A) -> organic anatomy, keep it!
  if (/[csqta]/i.test(cleaned)) return false;
  // Count line/move commands: 2 to 5 simple straight segments (open OR closed back-on-itself leader/bracket)
  const cmds = cleaned.match(/[mlhv]/gi) || [];
  return cmds.length >= 2 && cmds.length <= 5;
}

function isTinyDarkArrowhead($el) {
  const fill = getEffectiveStyle($el, 'fill');
  if (!isDarkLineStroke(fill)) return false;
  const pts = ($el.attr('points') || '').trim();
  if (pts) {
    const nums = pts.split(/[\s,]+/).map(Number).filter(Number.isFinite);
    if (nums.length >= 6 && nums.length <= 12) {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (let i = 0; i < nums.length - 1; i += 2) {
        minX = Math.min(minX, nums[i]); maxX = Math.max(maxX, nums[i]);
        minY = Math.min(minY, nums[i + 1]); maxY = Math.max(maxY, nums[i + 1]);
      }
      if (maxX - minX <= 28 && maxY - minY <= 28) return true;
    }
  }
  const d = ($el.attr('d') || '').trim();
  if (d) {
    const cmds = d.match(/[mlhvcsqta]/gi) || [];
    if (cmds.length >= 2 && cmds.length <= 10) {
      const nums = (d.match(/-?[\d.]+/g) || []).map(Number).filter(Number.isFinite);
      if (nums.length >= 6 && nums.length <= 36) {
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        for (let i = 0; i < nums.length - 1; i += 2) {
          minX = Math.min(minX, nums[i]); maxX = Math.max(maxX, nums[i]);
          minY = Math.min(minY, nums[i + 1]); maxY = Math.max(maxY, nums[i + 1]);
        }
        if (maxX - minX <= 34 && maxY - minY <= 34) return true;
      }
    }
  }
  return false;
}

function localName(el) {
  return String(el?.tagName || el?.name || '')
    .replace(/^.*:/, '')
    .toLowerCase();
}

function sanitizeSvg(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const $ = cheerio.load(raw, { xmlMode: true });
  const $svg = $('*')
    .filter((_, el) => localName(el) === 'svg')
    .first();
  if (!$svg.length) {
    throw new Error(`No <svg> root element in ${filePath}`);
  }

  const stats = {
    removedText: 0,
    removedCalloutGroups: 0,
    removedLeaderLines: 0,
    removedBgRects: 0,
    embeddedImages: $('*').filter((_, el) => localName(el) === 'image').length,
  };

  // 1. Ensure clean numeric viewBox and remove fixed width/height
  let vb = $svg.attr('viewBox');
  let vbW = 0;
  let vbH = 0;
  if (vb) {
    const nums = vb
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    if (nums.length === 4 && nums.every(Number.isFinite) && nums[2] > 0 && nums[3] > 0) {
      vbW = nums[2];
      vbH = nums[3];
      $svg.attr('viewBox', `${nums[0]} ${nums[1]} ${nums[2]} ${nums[3]}`);
    } else {
      vb = null;
    }
  }
  if (!vb) {
    const w = parseNumericDim($svg.attr('width')) ?? 800;
    const h = parseNumericDim($svg.attr('height')) ?? 600;
    vbW = w;
    vbH = h;
    $svg.attr('viewBox', `0 0 ${Math.round(w)} ${Math.round(h)}`);
  }
  $svg.removeAttr('width');
  $svg.removeAttr('height');
  $svg.attr('preserveAspectRatio', 'xMidYMid meet');

  // 2. Remove all <text>, <tspan>, <flowRoot>, <title>, <desc>, <metadata>, editor chrome (namespace-agnostic)
  const STRIP_TAGS = new Set([
    'text',
    'tspan',
    'textpath',
    'flowroot',
    'flowpara',
    'flowspan',
    'flowregion',
    'title',
    'desc',
    'metadata',
    'namedview',
  ]);
  const textEls = $('*').filter((_, el) => STRIP_TAGS.has(localName(el)));
  stats.removedText = textEls.length;
  textEls.remove();

  // 3. Detect & remove standalone callout/leader-line groups by id or inkscape:label
  $('*')
    .filter((_, el) => localName(el) === 'g')
    .each((_, el) => {
      const $g = $(el);
      const id = $g.attr('id') || '';
      const inkLabel = $g.attr('inkscape:label') || '';
      if (CALLOUT_ID_RE.test(id) || CALLOUT_ID_RE.test(inkLabel)) {
        const colorfulPaths = $g
          .find('*')
          .filter((__, child) => ['path', 'ellipse', 'circle', 'polygon'].includes(localName(child)))
          .filter((__, child) => {
            const fill = getEffectiveStyle($(child), 'fill');
            return Boolean(fill && fill !== 'none' && !isDarkLineStroke(fill) && !isWhiteColor(fill));
          });
        if (colorfulPaths.length <= 2) {
          stats.removedCalloutGroups += 1;
          $g.remove();
        }
      }
    });

  const isInsideDefs = ($el) => {
    const parents = $el.parents().toArray();
    return parents.some((p) =>
      ['defs', 'clippath', 'mask', 'pattern', 'lineargradient', 'radialgradient'].includes(localName(p))
    );
  };

  // 4. Strip solid white background <rect> elements & unfilled black callout/legend boxes
  $('*')
    .filter((_, el) => localName(el) === 'rect')
    .each((_, el) => {
      const $r = $(el);
      if (isInsideDefs($r)) return;
      const fill = getEffectiveStyle($r, 'fill');
      const stroke = getEffectiveStyle($r, 'stroke');
      if ((!fill || fill === 'none') && isDarkLineStroke(stroke)) {
        stats.removedLeaderLines += 1;
        $r.remove();
        return;
      }
      if (!isWhiteColor(fill)) return;
      const wRaw = $r.attr('width') || '';
      const hRaw = $r.attr('height') || '';
      const isFullPct = wRaw.trim() === '100%' && hRaw.trim() === '100%';
      const rw = parseNumericDim(wRaw) ?? 0;
      const rh = parseNumericDim(hRaw) ?? 0;
      const coversCanvas = vbW > 0 && vbH > 0 && rw >= vbW * 0.6 && rh >= vbH * 0.6;
      const isTopLevel = localName($r.parent()[0]) === 'svg' || localName($r.parent().parent()[0]) === 'svg';
      if (isFullPct || coversCanvas || (isTopLevel && rw >= vbW * 0.4 && rh >= vbH * 0.4)) {
        stats.removedBgRects += 1;
        $r.remove();
      }
    });

  // 5. Remove standalone thin dark straight leader <line>, <polyline>, <polygon>, and straight 2-5pt <path> elements + arrowheads
  $('*')
    .filter((_, el) => ['line', 'polyline', 'polygon'].includes(localName(el)))
    .each((_, el) => {
      const $l = $(el);
      if (isInsideDefs($l)) return;
      const fill = getEffectiveStyle($l, 'fill');
      const stroke = getEffectiveStyle($l, 'stroke');
      const hasMarker = Boolean($l.attr('marker-end') || $l.attr('marker-start'));
      if (
        hasMarker ||
        ((!fill || fill === 'none') && isDarkLineStroke(stroke)) ||
        isTinyDarkArrowhead($l)
      ) {
        stats.removedLeaderLines += 1;
        $l.remove();
      }
    });

  $('*')
    .filter((_, el) => localName(el) === 'path')
    .each((_, el) => {
      const $p = $(el);
      if (isInsideDefs($p)) return;
      const fill = getEffectiveStyle($p, 'fill');
      const stroke = getEffectiveStyle($p, 'stroke');
      const d = $p.attr('d') || '';
      const hasMarker = Boolean($p.attr('marker-end') || $p.attr('marker-start'));
      if (
        hasMarker ||
        ((!fill || fill === 'none') && isDarkLineStroke(stroke) && isSimpleStraightPath(d)) ||
        isTinyDarkArrowhead($p)
      ) {
        stats.removedLeaderLines += 1;
        $p.remove();
      }
    });

  // Also remove orphaned empty <g> or <switch> wrappers
  for (let pass = 0; pass < 3; pass++) {
    $('*')
      .filter((_, el) => ['g', 'switch'].includes(localName(el)))
      .each((_, el) => {
        const $g = $(el);
        if ($g.children().length === 0 && !$g.text().trim()) {
          $g.remove();
        }
      });
  }

  // Diagnostic: check for suspiciously high count of tiny solid-black filled <path> glyphs (outlined text)
  let darkFilledPaths = 0;
  let totalPaths = 0;
  $('*')
    .filter((_, el) => localName(el) === 'path')
    .each((_, el) => {
      const $p = $(el);
      if (isInsideDefs($p)) return;
      totalPaths += 1;
      const fill = getEffectiveStyle($p, 'fill');
      const d = $p.attr('d') || '';
      if (isDarkLineStroke(fill) && d.length > 10 && d.length < 350) {
        darkFilledPaths += 1;
      }
    });

  const output = $.xml();
  return {
    output,
    viewBox: $svg.attr('viewBox'),
    totalPaths,
    darkFilledPaths,
    ...stats,
  };
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  if (!fs.existsSync(RAW_DIR)) {
    console.error(`Raw anatomy directory not found: ${RAW_DIR}`);
    process.exit(1);
  }

  // Clean stale files in public/anatomy that are no longer in raw-anatomy
  const rawFiles = fs.readdirSync(RAW_DIR).filter((f) => f.endsWith('.svg'));
  const rawSet = new Set(rawFiles);
  for (const existing of fs.readdirSync(OUT_DIR)) {
    if (existing.endsWith('.svg') && !rawSet.has(existing)) {
      fs.unlinkSync(path.join(OUT_DIR, existing));
      console.log(`[CLEANED] Removed omitted plate public/anatomy/${existing}`);
    }
  }

  console.log(`Sanitizing ${rawFiles.length} raw SVG(s) -> public/anatomy/\n`);
  for (const file of rawFiles) {
    const inPath = path.join(RAW_DIR, file);
    const outPath = path.join(OUT_DIR, file);
    const res = sanitizeSvg(inPath);
    fs.writeFileSync(outPath, res.output, 'utf8');

    const kb = (Buffer.byteLength(res.output, 'utf8') / 1024).toFixed(1);
    const warnFlags = [];
    if (res.embeddedImages > 0) warnFlags.push(`EMBEDDED_RASTER=${res.embeddedImages}`);
    if (res.darkFilledPaths > 45) warnFlags.push(`POSSIBLE_OUTLINED_TEXT=${res.darkFilledPaths}`);

    console.log(
      `[OK] ${file} (${kb} KB) | viewBox="${res.viewBox}" | paths=${res.totalPaths} | stripped: text=${res.removedText}, groups=${res.removedCalloutGroups}, leaders=${res.removedLeaderLines}, bgRects=${res.removedBgRects}${
        warnFlags.length ? ` | WARN: ${warnFlags.join(', ')}` : ''
      }`
    );
  }
}

main();
