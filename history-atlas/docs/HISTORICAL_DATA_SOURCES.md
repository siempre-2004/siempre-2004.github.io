# 已接入的历史人口与耕地数据

数据取回日期：2026-12-27。生成文件：`data/indicators-historical.json`。

本文件记录已经下载、解析并核验的数值，不是未来数据源清单。目前有 **717 条记录**：全球、欧洲和来源中的 China 固定地理统计区各有 187 条人口记录、52 条耕地面积记录，范围均为 **100–1960 年**。东亚总量暂缺，不以中国数据替代。

## 来源链与口径

| 指标及导入年份 | 来源链 | 发布内容与限制 |
| --- | --- | --- |
| 人口，100–1790 年的已发布节点 | [HYDE 3.3（2023）](https://doi.org/10.24416/UU01-AEZZIT) → [OWID 长期人口序列](https://ourworldindata.org/grapher/population) | 历史人口重建。全球及大洲早期汇总由 HYDE 提供；不是各年份的实测户籍数 |
| 人口，1800–1949 年 | [Gapminder Population v7（2022）](https://www.gapminder.org/data/documentation/gd003/) → OWID | 已发布的年度人口估计。上游可能使用插值、估算及平滑；本项目没有新增插值。OWID 全球值在这一时期由可用国家序列加总 |
| 人口，1950–1960 年 | [UN World Population Prospects 2024](https://population.un.org/wpp/downloads/) → OWID | 联合国历史人口估计，非未来预测；不将估计值声称为直接人口普查计数 |
| 耕地面积，100–1960 年的已发布节点 | [HYDE 3.5（2025）](https://doi.org/10.24416/UU01-F45D44) → [OWID 耕地序列](https://ourworldindata.org/grapher/cropland-use-over-the-long-term) | 土地利用重建。`cropland` 为 arable land and permanent crops；不是作物收获面积、单产或粮食产量 |

HYDE 原始小型 TXT 目录在本次访问返回浏览器检查拒绝页面，因此使用 OWID 官方公布的 CSV 端点作为可复现传递来源，保留原始研究、版本、完整元数据和许可。没有下载数 GB 的全球栅格，也没有绕过该检查。

这里的早期人口为 **HYDE 3.3**，耕地为 **HYDE 3.5**，不能把两者说成同一版本。人口的来源在 **1800、1950 年**切换，方法变化可能造成断点，不能把所有差异直接解释为战争或饥荒的结果。

## 地区对应关系

| 本站 `regionId` | CSV `Entity` / `Code` | 范围说明 |
| --- | --- | --- |
| `world` | `World` / `OWID_WRL` | 使用来源已经发布的全球汇总，不重新加总地图中的古代政权 |
| `europe` | `Europe` / `OWID_EUR` | 使用来源的 Europe 分组。早期人口采用 HYDE 大洲估计，1800 年后采用 OWID 国家分组汇总；不等于欧盟、罗马帝国或欧洲视窗内全部土地 |
| `china` | `China` / `CHN` | 来源单列的固定地理统计区，按来源现行边界回溯；不能映射为汉、唐、宋、元、明等朝代的疆域总量，也不等于东亚总量 |
| `east-asia` | 无匹配汇总 | 暂缺；没有把若干有数据的地区相加后冒充完整东亚 |

上游人口图表元数据明确说明国家数据采用现行地理边界。这里只保留原来的统计区域及名称，不将国家或大洲统计自动投射到历史疆域多边形上。

## 实际年份与数值

源文件本次提供的时间步长如下；这些规则来自实际 CSV 行，不是由代码生成的年份网格：

- 两项指标在 100–1700 年均有每 100 年一个节点。
- 人口在 1710–1790 年每 10 年一个节点，1800–1960 年有年度估计。
- 耕地在 1710–1950 年每 10 年一个节点，1951–1960 年有年度记录。
- 没有 1279、1492 年的人口或耕地行；也没有 1815、1914、1938 年的耕地行。邻近年份必须以其真实年份显示。

以下是从 CSV 直接解析的全球样例，供核对单位；展示时宜改为约数，不能把文件位数当作史料精度：

| 年份 | 人口（人） | 耕地面积（ha） |
| --- | ---: | ---: |
| 100 | 237,052,192 | 143,388,350 |
| 600 | 271,638,944 | 144,420,210 |
| 1000 | 323,462,624 | 178,670,480 |
| 1200 | 444,653,984 | 253,179,600 |
| 1700 | 595,456,896 | 311,200,670 |
| 1950 | 2,493,092,852 | 1,197,953,300 |
| 1960 | 3,015,470,889 | 1,323,434,000 |

转换步骤只有单位名称规范化：`people → persons`、`hectares → ha`，系数均为 **1**。没有乘百万、将 km² 当 ha，或按地图年份插值。数值同时保留 `originalValue` 字符串、`originalUnit`、`sourceEntity` 和 `sourceCode`。

## 下载地址、文件与完整性

脚本：`scripts/import-historical-indicators.py`。只依赖 Python 标准库。

| 文件类型 | 人口 | 耕地 |
| --- | --- | --- |
| CSV | [population.csv](https://ourworldindata.org/grapher/population.csv) | [cropland-use-over-the-long-term.csv](https://ourworldindata.org/grapher/cropland-use-over-the-long-term.csv) |
| 图表元数据 | [population.metadata.json](https://ourworldindata.org/grapher/population.metadata.json) | [cropland metadata](https://ourworldindata.org/grapher/cropland-use-over-the-long-term.metadata.json) |
| 完整指标元数据 | [指标 953903](https://api.ourworldindata.org/v1/indicators/953903.metadata.json) | [指标 1269904](https://api.ourworldindata.org/v1/indicators/1269904.metadata.json) |

`data/raw/historical-indicators/` 保存筛选后的 CSV、两层原始元数据及 `manifest.json`。筛选只保留指定的三个来源实体和 100–1960 年非空记录，保持数值字符串；不聚合、不重算、不补缺。CSV 文件换行统一为 LF；该处理后的校验值与完整下载的校验值分别记录，不能混为一谈。

完整下载 CSV 的 SHA-256：

| 指标 | 完整下载 SHA-256 |
| --- | --- |
| 人口 | `6e72d4ffe8f0e940df60c90b13c8ad6eda85043b995b244e8b3e20b1e833b541` |
| 耕地 | `3566f068a7f7f7ad21b0efcd15ae66811d45e8f5d91cca949a03b83bc85ea49a` |

清单还保存完整下载字节数、行数、筛选后的行数和 SHA-256、元数据 SHA-256、来源列名及单位。只在 `--refresh` 时联网；默认构建从已保存的副本读取，保证上游以后更新时本版仍可复现。

```bash
# 从已有副本离线重新生成
python3 scripts/import-historical-indicators.py

# 检查副本完整性与生成结果可复现性，不改文件
python3 scripts/import-historical-indicators.py --verify

# 重新取回来源，更新副本与输出；更新后复核来源版本和许可
python3 scripts/import-historical-indicators.py --refresh
```

脚本检查原始列结构、指标 ID、单位、再分发标记、重复实体年份、负值、非数值和导入边界。它拒绝损坏的副本，而不是继续生成看似有效的数据。格式和完整性检查不等于历史真实性已经获得保证。

## 许可与署名

本仓库代码许可不覆盖这些第三方数据。

- **HYDE 3.3**：Utrecht 的[主发布页](https://public.yoda.uu.nl/geo/UU01/AEZZIT.html)和 OWID 来源元数据均记为 **CC BY 4.0**。
- **Gapminder v7**：OWID 完整来源元数据记为 **CC BY 4.0**，保留 Gapminder 与 OWID 署名。
- **UN WPP 2024**：OWID 完整来源元数据记为 **CC BY 3.0 IGO**，保留联合国人口司和 OWID 署名。
- **OWID 的整理工作**：其数据页面标注 **CC BY 4.0**，同时明确第三方数据保留原提供方条件。
- **HYDE 3.5 存在许可标注差异**：截至本次核验，Utrecht 的[主发布页](https://public.yoda.uu.nl/geo/UU01/F45D44.html)写 **CC BY 4.0**，但取回的 OWID 完整元数据对该来源仍写 **CC BY-NC 4.0**。两条记录均已保留；这个原型不将该衍生数据宣称为可无限制商用，商业复用前需确认具体版本条件。不能沿用 HYDE 3.2 存档的 CC0 来覆盖 3.3 或 3.5。

推荐图表简短署名：

`人口：HYDE (2023) / Gapminder (2022) / UN WPP (2024)，经 Our World in Data 整理；耕地：HYDE (2025)，经 Our World in Data 整理。`

历史土地利用方法论文：Klein Goldewijk, K., Beusen, A., Doelman, J. and Stehfest, E. (2017), *Anthropogenic land use estimates for the Holocene – HYDE 3.2*, Earth System Science Data 9, 927–953，[DOI](https://doi.org/10.5194/essd-9-927-2017)。该论文解释模型背景，不意味着本次用的是 3.2 数值。
