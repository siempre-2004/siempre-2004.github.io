# Third-party data and software

Original app code is MIT. This does **not** relicense the following assets.

| Paths | Source and author | License | Changes |
| --- | --- | --- | --- |
| `data/borders/*.geojson` | [historical-basemaps](https://github.com/aourednik/historical-basemaps), André Ourednik and contributors; commit `2bc211ee968eef5706857a171e68c199ae47c80f` | Upstream repository GPL-3.0; full text in `licenses/historical-basemaps-GPL-3.0.txt` | Per-feature topology-preserving simplification at 0.10 degrees, 3-decimal coordinate rounding, attribution metadata; no historical corrections |
| `data/land.geojson` | [Natural Earth](https://www.naturalearthdata.com/), Tom Patterson, Nathaniel Vaughn Kelso and contributors | [Public domain](https://www.naturalearthdata.com/about/terms-of-use/) | Unmodified 1:110m land GeoJSON; modern physical geography only |
| `vendor/leaflet.js`, `vendor/leaflet.css`, `vendor/images/*` | [Leaflet 1.9.4](https://leafletjs.com/), Vladimir Agafonkin and contributors | BSD-2-Clause; full text in `licenses/leaflet-BSD-2-Clause.txt` | Unmodified distribution files |

`data/snapshots.json` records upstream and output checksums and pinned source URLs. `data/assets.json` records the other map/software assets. `scripts/import-basemaps.py` is the reproducible transformation source. The upstream README is retained in `licenses/` with provenance and upstream limitations. Data are explicitly approximate, for world/continent scale only, and have not undergone historical or topological correction. Simplifying adjacent polygons separately may leave seams and overlaps.

Event descriptions in `data/events.json` are short original factual summaries with reference links. Point coordinates are approximate editorial placements, not copied battlefield geometry. Referenced web pages and images are not bundled, and their copyright remains with their owners. No third-party map screenshots or music are included. Historical paintings added in v0.3 are listed below with their own public-domain status.

Before adding another dataset, record its specific license; do not assume all historical information services use the same terms. See `docs/DATA_POLICY.md`.

## Population and agricultural indicators (v0.2)

`data/indicators*.json`, `data/raw/historical-indicators/`, and `data/source-extracts/modern-selected.csv` contain selected public source values and provenance. These data are **not** relicensed under the app's MIT license. The historical and modern import scripts retain exact source entity/year/value rows, rename unit labels without numerical conversion, and merge them without imputation or allocation to political boundaries. Original source gaps remain gaps.

| Source | Selected data | License / attribution |
| --- | --- | --- |
| HYDE 3.3 (2023), Klein Goldewijk / Utrecht University, processed by OWID | Population before 1800 | [Primary publication](https://doi.org/10.24416/UU01-AEZZIT): CC BY 4.0. OWID processing CC BY 4.0 |
| Gapminder population v7 (2022), processed by OWID | Population 1800–1949 | CC BY 4.0; [documentation](https://www.gapminder.org/data/documentation/gd003/) |
| United Nations DESA Population Division, World Population Prospects 2024, processed by OWID | Population 1950–2023 estimates | CC BY 3.0 IGO for UN data; CC BY 4.0 for OWID processing. [WPP](https://population.un.org/wpp/) |
| HYDE 3.5 (2025), Klein Goldewijk / Utrecht University, processed by OWID | Cropland 100–1960 | Licensing discrepancy retained: [primary publication](https://doi.org/10.24416/UU01-F45D44) states CC BY 4.0, while frozen OWID full metadata records CC BY-NC 4.0. The extract is not advertised as commercially unrestricted; confirm this specific version before commercial reuse |
| Food and Agriculture Organization of the United Nations, FAOSTAT Land Use (2026) and Crops and Livestock Products (2025), processed by OWID | Cropland and cereals 1961–2024 | CC BY 4.0, subject to [FAO database terms](https://www.fao.org/contact-us/terms/db-terms-of-use/en). Sources: [RL](https://www.fao.org/faostat/en/#data/RL), [QCL](https://www.fao.org/faostat/en/#data/QCL) |

Data accessed 27 December 2026. This project is not endorsed by the UN, FAO, Utrecht University, Gapminder, or OWID. Specific source versions, source/extract hashes, definition and spatial-scope notes, recommended attribution, and reproduction instructions appear in [historical source notes](docs/HISTORICAL_DATA_SOURCES.md) and [modern source notes](docs/MODERN_DATA_SOURCES.md). Do not assume OWID's own content license replaces the license of underlying datasets.


## Historical illustrations (v0.3)

| Local image | Creator / work | Rights and source |
| --- | --- | --- |
| `assets/history/qingming-bridge.jpg` | Zhang Zeduan, *Along the River During the Qingming Festival*, original scroll detail, Northern Song | Public domain, faithful reproduction, PD-Art / PD-old-100. [Commons source](https://commons.wikimedia.org/wiki/File:Along_the_River_During_the_Qingming_Festival_(detail_of_original).jpg) |
| `assets/history/waterloo-sadler.jpg` | William Sadler II, *Battle of Waterloo*, 19th-century painting | Public domain, PD-Art / PD-old-100-expired. [Commons source](https://commons.wikimedia.org/wiki/File:Battle_of_Waterloo_1815_(cropped).jpg) |
| `assets/history/harvesters-bruegel.jpg` | Pieter Bruegel the Elder, *The Harvesters*, 1565 | Public-domain work; The Met Open Access image under CC0. [Museum source](https://www.metmuseum.org/art/collection/search/435809) |

Downloaded existing official thumbnails without editing the image files. The layout may crop their display using CSS to fit a card. Image dates are independent of selected comparison years; they provide historical context, not precise cartographic or statistical evidence. Source URLs, download URLs, attribution, license evidence, image dimensions and checksums are recorded in [IMAGE_SOURCES.md](docs/IMAGE_SOURCES.md) and `data/visual-stories.json`. Public Domain Mark identifies status and is not a new license. The app's MIT license does not replace these rights statements.


## China research and regional maps (v0.4)

`data/china-borders/*.geojson` derives from the same pinned historical-basemaps GPL-3.0 source, retaining original feature geometry within the geographic selection. Known contradictory features are excluded rather than relabeled. `data/china-atlas.json` records exact input/output hashes, exclusions and limitations; `scripts/import-china-basemaps.py` reproduces the selection. These are approximate, partially screened historical maps, not CHGIS administrative polygons.

`data/china-research.json` contains original factual summaries and bibliographic links. It does not include paper PDFs, protected article text, scanned maps, or CNKI full-text exports. The independent Northern Song case uses eight factual values from He Fanneng, Li Meijiao and Liu Haolong (2016), *Reconstruction of cropland area at Lu scale and its spatial-temporal characteristics in the Northern Song Dynasty*, Acta Geographica Sinica 71(11), 1967–1978, DOI [10.11821/dlxb201611008](https://doi.org/10.11821/dlxb201611008), Table 4. The publisher permits noncommercial academic/teaching uses of the article; no claim of unrestricted rights over the article or its maps is made. The display preserves the authors' reconstruction and interpolation caveats, and does not merge these figures into the modern/fixed-China series.

The remaining research references are linked, with abstracts distinguished from full text. CHGIS and Hartwell data have not been redistributed; their individual access and license conditions are discussed in `docs/CHINA_MAP_SOURCES.md`.


## 中国专题追加研究（v0.6）

`data/china-periods.json`、`data/china-wars.json`采用项目自行撰写的事实摘要，各条附来源与访问层级。没有复制论文正文、受保护图版或原始网站设计。

`data/china-studies.json`保留三项研究中用于对照的事实数据与出处：曹雪等（2014）表1的部分地区、李屹凯等（2026）正文五个两湖时点、张岩（1999）表3中的登记/模型两列。作者、期刊、原始单位、读取定位和方法限制见[中国人口耕地研究](docs/CHINA_STATISTICAL_STUDIES.md)。这些作者研究数据不意味着本项目对原论文版权或独立数据库权利的许可；文章及图版权利归其权利人。2014原文声明非商业学术研究、交流和教学使用条件，未将原文全文并入本仓库。

新增疆域文件仍适用前述 historical-basemaps GPL-3.0 与固定上游出处；没有使用收费地图集扫描图。
