# 中微子观测站 / Neutrino Observatory

`#/neutrino` mounts this atlas above the ENPG research introduction. Run `npm run dev` at the repository root and visit `/#/neutrino`. Start at TRIDENT; drag the globe or search for an experiment. Each colored dot at the top of the detail pane is a tab (arrow keys switch tabs). On the third tab, expand 反应通道 to read the full text alongside the tables. It stays open when switching tabs until you close it. On the fourth tab, events and instrument drawings are illustrative, not measured data. Select a drawing and click it or press Enter to enlarge it; zoom with the wheel or pinch, then drag to pan. Click or press Escape to close.

## Data and maintenance

- This is a **December 2026 snapshot**, not a live registry. `records.json` contains 143 catalogue entries, including labs, beams, concepts and historical entries. 140 have approximate map positions; these are not counts of independent operating observatories. Search covers the entire catalogue, even when the stage filter hides historical records.
- Directory adapted from [Neutrino Atlas](https://neutrino-atlas.com/data/), Neutrino Knowledge Foundation, `experiments` 2026-12, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Adaptations include translation, classification, geographic grouping, selected status updates, separate ARCA/ORCA entries and the addition of TAO. Keep attribution and the license link with the catalogue. See `sources.json` and `profiles.json` for per-experiment references. Approximate locations are for orientation only.
- The globe uses recolored [Natural Earth](https://www.naturalearthdata.com/) terrain, ocean and land data. Moon texture: [NASA Scientific Visualization Studio, LROC/LOLA](https://svs.gsfc.nasa.gov/4720/). The space scene is not to scale.
- `news.json` and `profiles.json` hold curated news and summaries. There is no remote feed or private backend. English navigation and overviews use the site language; news, extended notes and illustrations are Chinese-language material. Review URLs and dates when updating these files.
- `images.json` maps station IDs and technical figure keys to content-addressed WebP files under `public/observatory/`. Keep `image-sources.json` alongside the manifest for the available source pages, credits and original image links. These are separate from the directory license; rights remain with the respective authors and institutions. Load only the selected station's overview or study images, not the complete photo library. The same files are used for the zoom viewer.
- The ID keys of `dossiers.json` and `deepDemos` in `demos.js` must agree. These are trusted, reviewed static sources: the scientific tables include inline markup. Do not insert untrusted content. The demo code loads only when its tab is opened.

## Verification

Run `npm run build` and `npm run preview`. At `/#/neutrino`, check narrow and wide layouts, both languages and themes, full screen and return, filters and search (try IceCube and TRIDENT), and all four tabs. Switch away and back to check that a single globe is mounted. Confirm that the group introduction and Cherenkov animation remain below the atlas.
