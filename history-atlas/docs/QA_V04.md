# v0.4 verification — 2026-12-27

- `npm run validate`: passed for existing global geometry, 1,418 source observations and three licensed images.
- `npm test`: 48/48 passed, including 12 China map provenance/exclusion checks, six China research checks and two Song unit-conversion checks.
- China import verification reproduced all regional output bytes against pinned cached upstream files.
- Managed Sites preview inspected using the cloud browser. Verified China/world switching, unavailable 1200 map state, 1000/1100 comparison, 1138 research node versus actual 1100 map year, and Song year selection.
- Responsive preview: a temporary 390px-wide same-origin iframe (375px content width with scrollbar), not a physical device. No horizontal overflow; Chinese topic buttons and Song bars work, selected Song year survives a topic change, 2024 population remains missing with separately dated 2023 reference, and 2024 borders remain absent.
- Earlier full Playwright suite was not rerun in this managed workflow. Its China-1200 expectation was updated to the intentional exclusion, then return to the available 1000 map. Browser checks above used the managed preview instead.
- No claim of complete historical accuracy: source-year conflicts and six excluded features are documented. No province/county reconstruction imported.
