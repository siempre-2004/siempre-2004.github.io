# v0.6 verification — 2026-12-29

## Data and behavior

- 63/63 unit and data tests pass; existing source validation passes.
- China geometry: 16 snapshots, 662 retained features. Import verification matched retained geometry to fixed upstream bytes; 9 documented exclusions. Snapshot files are not individually reconstructed historical borders.
- 11 reading periods, 10 additional sourced war/settlement entries, 11 Chinese battle entries including the existing Jingkang event. All China filtering excludes unrelated East Asian entries.
- 3 additional studies, 67 source rows. Raw numeric table values, units, source identities, missing values and differing research scopes checked. Publication years are not inserted into the research-year selector.
- Period maps use an explicit reviewed candidate list: Southern Song, Qin and Five Dynasties remain without a qualifying map. 1279 is offered under Yuan, not as Southern Song territory.

## Managed browser QA

Desktop and a 390 × 844 CSS-pixel iframe were inspected; this is not a physical handset test. The mobile layout conflict between old fixed grid rows and new sections was corrected. Content width and scroll width both measured375px (390px in fullscreen with the scrollbar removed).

- Chinese map names and clickable area keys visible; mobile initial camera fitted to the China regional window.
- Selected historical-period button kept visible in the horizontal phone rail.
- Southern Song selection shows1127/no borders, no stale polygon and no borrowed1279 candidate. Yuan selection correctly shows1279/Yuan.
- Han selection displays200BCE; fullscreen enter/exit works without overflow.
- Mobile research region Hubei and year1820 displays412.5万公顷, updates main year1820 with no border snapshot, and preserves chart reading position.
- All-war filter shows11 entries including Jingkang; locating Jingkang displays1127 and the correct event detail.
- Navigation, map notices, local image and original source links retained.

The temporary phone-qa.html is excluded by the final clean build. Mainland China reachability has not been measured.
