# SurgShelf & OR Prep

Offline-first clinical reference, NBME Surgery Shelf algorithm trainer, Pre-Scrub OR interactive anatomy briefing app, OR Survival manual, SICU Cheatsheet, and Vascular Surgery Rounding companion built with React, TypeScript, Tailwind CSS v4, and Vite PWA.

## Core Modules

- **Shelf Algorithms (`/` & `/case/:caseId`):** Stepwise NBME Surgery Shelf decision trees with distractor analysis, right-click/mobile answer strikethrough, 90-second pace timer, Zen sidebar collapse (`[`), and AnkiConnect / RFC-4180 CSV export.
- **Pre-Scrub OR (`/or` & `/or/:procedureId`):** Standardized 3-column interactive anatomical diagrams (`<AnatomicalDiagramFrame />` + `<HybridAnatomyPlate />`) featuring spotlight focus masks, toggleable surgical overlays, Quiz Labels mode (`[01]`–`[08]`), 60-second operative blueprints, and attending pimping decks.
- **OR Survival (`/or-survival`):** Side-by-side surgical instrument look-alike spotter SVGs, suture cutting-length rules & matrix, interactive 30° laparoscope light-cord schematic, knot throw counts, sterile field checklist, and active-recall Quiz Mode.
- **SICU Cheatsheet (`/sicu`):** Bedside lines/abbreviations, bidirectional brand/generic ICU medications, Brain Injury Guidelines (`BIG 1 / BIG 2 / BIG 3`), FAST HUG BID / ARDSNet / ATLS protocols, and 7 zero-latency bedside calculators.
- **Vascular Surgery (`/vascular`):** Copyable bilateral pulse & Doppler quick-grid, post-op rounding checklists, 60-second vascular SOAP template, conduits & vascular drips, Rutherford ALI, EVAR Endoleak types, AAA/NASCET thresholds, and ABI / SVS WIfI / IV Heparin calculators.
- **Global Quick-Search (`⌘K` / `Ctrl+K`):** Instant cross-module jump palette indexing Shelf cases, OR procedures, anatomical hotspots, OR Survival instruments/sutures, SICU items, and Vascular references.

## Development

```bash
npm install
npm run dev
npm run build
```

To re-run or extend the open-license Wikimedia Commons anatomical SVG pipeline:

```bash
node scripts/fetch-anatomy.mjs
node scripts/sanitize-anatomy-svgs.mjs
```

In development (`npm run dev`), append `?grid=1` to any Hybrid Plate route (e.g. `/or/lap-chole?grid=1`) to display the `40px` coordinate calibration grid. This helper is strictly gated behind `import.meta.env.DEV` and stripped from production bundles.

## License & Anatomical Attributions

The **SurgShelf & OR Prep** application source code is licensed under the **MIT License**.

Individual anatomical base plates stored in `public/anatomy/` retain their respective Creative Commons or Public Domain licenses from Wikimedia Commons, as detailed in [`src/data/or/anatomyAttributions.json`](src/data/or/anatomyAttributions.json):

| Procedure | Source & Author | License |
| :--- | :--- | :--- |
| Laparoscopic Cholecystectomy (`or-lap-chole`) | [Biliary system new.svg](https://commons.wikimedia.org/wiki/File:Biliary_system_new.svg) — Biliary_system.svg : Vishnu2011 derivative work: Vishnu2011 ( talk ) | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) |
| AV Fistula Creation (`or-av-fistula`) | [Arteriovenous graft (en).svg](https://commons.wikimedia.org/wiki/File:Arteriovenous_graft_(en).svg) — Kubiik | [Public domain](https://creativecommons.org/publicdomain/mark/1.0/) |

*Disclaimer: For medical education and board preparation only. Not intended for clinical decision-making.*
