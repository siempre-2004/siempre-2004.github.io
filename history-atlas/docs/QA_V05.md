# v0.5 verification — 2026-12-29

- `npm run validate`: passed. Source/provenance validation, not a guarantee of historical accuracy.
- `npm test`: 48/48 passed, including all 11 China geometry snapshots and corrected 1700 exclusion.
- `npm run build`: passed. Static relative paths support a project subdirectory.
- Managed browser review at desktop width and a 390 × 844 CSS-pixel iframe (375 px content area with scrollbar); not a physical-phone test. No horizontal document overflow at either width.
- Mobile fullscreen enter, next year (1000 → 1100), exit and restored normal layout passed.
- Desktop China navigation from world/1200 selects available China/1000. Fullscreen two-year comparison loads both 1000 and 1279 maps and exits normally.
- 2024 China selection shows missing current-year population with explicitly dated 2023 nearby reference; cropland and cereal values retain 2024.
- Dark map, large year heading, toolbar, timeline and indicator headings reviewed visually.
- Map/data/image libraries are local. Public source/license links do not load third-party runtime assets.
- Mainland China network reachability has not been tested from a mainland connection. GitHub Pages is an offshore free host.

A temporary `phone-qa.html` was used only inside the preview build. The final build removes it.
