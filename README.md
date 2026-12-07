# SurgShelf & OR Prep

Offline-first clinical reference, NBME Surgery Shelf algorithm trainer, Pre-Scrub OR interactive anatomy briefing app, OR Survival manual, SICU Cheatsheet, and Vascular Surgery Rounding companion built with React, TypeScript, Tailwind CSS v4, and Vite PWA.

## Core Modules

- **Shelf Algorithms (`/` & `/case/:caseId`):** Stepwise NBME Surgery Shelf decision trees with distractor analysis, right-click/mobile answer strikethrough, 90-second pace timer, Zen sidebar collapse (`[`), and AnkiConnect / RFC-4180 CSV export.
- **Pre-Scrub OR (`/or` & `/or/:procedureId`):** Unified multi-mode `<SurgicalViewport />` (`OR Photo`, `3D Model` via Sketchfab Viewer API, `Op Video` with interactive chapter chips, and custom 2.5D interactive `Schematic` SVGs), Quiz Labels mode (`[01]`–`[08]`), 60-second operative blueprints, and attending pimping decks.
- **OR Survival (`/or-survival`):** Side-by-side surgical instrument look-alike spotter SVGs, suture cutting-length rules & matrix, interactive 30° laparoscope light-cord schematic, knot throw counts, sterile field checklist, and active-recall Quiz Mode.
- **SICU Cheatsheet (`/sicu`):** Bedside lines/abbreviations, bidirectional brand/generic ICU medications, Brain Injury Guidelines (`BIG 1 / BIG 2 / BIG 3`), FAST HUG BID / ARDSNet / ATLS protocols, and 7 zero-latency bedside calculators.
- **Vascular Surgery (`/vascular`):** Copyable bilateral pulse & Doppler quick-grid, post-op rounding checklists, 60-second vascular SOAP template, conduits & vascular drips, Rutherford ALI, EVAR Endoleak types, AAA/NASCET thresholds, and ABI / SVS WIfI / IV Heparin calculators.
- **Global Quick-Search (`⌘K` / `Ctrl+K`):** Instant cross-module jump palette indexing Shelf cases, OR procedures, anatomical hotspots, OR Survival instruments/sutures, SICU items, Vascular references, and About/Spec.

## Development

```bash
npm install
npm run dev
npm run build
```

## License & Media Attributions

The **SurgShelf & OR Prep** application source code is licensed under the **MIT License**.

Third-party intraoperative photography and embedded media retain their respective open licenses:

| Procedure | Source & Author | License |
| :--- | :--- | :--- |
| Laparoscopic Cholecystectomy (`or-lap-chole` OR Photo) | [Gallenblase.jpg](https://commons.wikimedia.org/wiki/File:Gallenblase.jpg) — Hic et nunc | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |

*Disclaimer: For medical education and board preparation only. Not intended for clinical decision-making.*
