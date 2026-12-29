# 现代人口、农作物用地与谷物产量

核验日期：2026-12-27。当前为 **701 条实际下载的年度记录**，没有根据地图面积推算，也没有补齐缺年。

## 目前可用的序列

| 指标 | 全球 | 东亚 | 欧洲 | 中国大陆统计范围 | 单位 |
| --- | --- | --- | --- | --- | --- |
| 人口 | 1961–2023 | 暂缺 | 1961–2023，UN 分组 | 1961–2023 | 人 |
| 农作物用地，含永久作物 | 1961–2024 | 1961–2024，FAO 分组 | 1961–2024，FAO 分组 | 1961–2024 | 公顷 |
| 谷物原粮产量 | 1961–2024 | 1961–2024，FAO 分组 | 1961–2024，FAO 分组 | 1961–2024 | 吨 |

2024 年有农业数据，但没有本版人口数据。界面应显示人口缺失，不能拿 2023 年值代替。东亚人口没有被世界银行的“东亚与太平洋”或任何收入组替代。本版也没有自行累加东亚国家或地区，避免在不充分核对成员范围时产生新口径。

## 下载源与指标含义

1. [Population & Demography / UN WPP 2024](https://ourworldindata.org/grapher/population-and-demography)：采用 7 月 1 日人口、男女合计、全年龄的 `estimates` 序列，原始发布者为联合国人口司，经 OWID 整理。统计估计不等于每年都开展过普查；没有导入未来预测。完整来源元数据：[indicator 951674](https://api.ourworldindata.org/v1/indicators/951674.metadata.json)。
2. [Cropland area / FAOSTAT RL](https://ourworldindata.org/grapher/cropland-area)：`cropland = arable land + permanent crops`。因此中文标注为“农作物用地（含永久作物）”，不要直接当作中国土地分类中的狭义“耕地”。不包含永久草场，不是全部农业用地，也不是可能重复计算复种的收获面积。完整来源元数据：[indicator 1357970](https://api.ourworldindata.org/v1/indicators/1357970.metadata.json)。
3. [Cereal production / FAOSTAT QCL](https://ourworldindata.org/grapher/cereal-production)：按干籽实收获的谷物产量；稻谷采用带壳重量。它不包含豆类、薯类等其他食物，不能等同于中国“粮食产量”口径，更不能当作热量供给。完整来源元数据：[indicator 1359986](https://api.ourworldindata.org/v1/indicators/1359986.metadata.json)。

下载使用 [OWID 官方 Grapher CSV API](https://docs.owid.io/projects/etl/api/chart-api/)，不是抓取图表中的显示数字。没有单位换算或额外舍入，保留 CSV 给出的有效数值精度。FAO 的原始入口分别为 [Land Use](https://www.fao.org/faostat/en/#data/RL) 和 [Crops and livestock products](https://www.fao.org/faostat/en/#data/QCL)。

## 地理范围与可比性

| 本项目 regionId | 源文件精确实体 | 处理 |
| --- | --- | --- |
| `world` | `World` | 直接选用各来源全球汇总，不按地图视窗或历史疆域重新求和 |
| `east-asia` | `Eastern Asia (FAO)` | 地理东亚；仅农业两项有值 |
| `europe` | 人口 `Europe (UN)`；农业 `Europe (FAO)` | 保留发布者自己的地理分组，不声称两者完全一致 |
| `china` | 三份文件均为 `China`，代码 `CHN` | 大陆统计范围，排除港澳台；不是 FAO 的较大 `China (FAO)` 汇总 |

[OWID 的 FAOSTAT 名称处理文档](https://docs.owid.io/projects/etl/data/faostat/)明确区分 `China, mainland` 与 `China` 汇总，前者被映射为本次选用的 `China`。这仅说明统计范围，不能据此给历史政权分配现代人口。UN WPP 同样将港澳台作为分别报告的统计区域；本文件只提取 `CHN` 记录。

欧洲农业数据在苏联解体前后存在口径断点。Cropland 上游元数据明确记录了 1992 年欧洲与亚洲范围变化。本项目保留该注释，并将欧洲农业序列分为 `fao-europe-pre1992` 和 `fao-europe-post1992`。谷物也作同样的保守分段，这是本项目的可比性处理，**不是捏造的上游谷物质量 flag**。界面不应跨这两段连线或直接给出“增长/下降率”。其他地区与人口保留独立的 `comparableSegment`。

`status: statistical` 只表示现代统计序列，与古代历史重建区分。源 CSV 只有 Entity、Code、Year、Value 四类列，没有逐行 FAO 原始状态标记；因此记录一律保留 `sourceFlags: not-provided`，不能称为“全部官方实测”。FAO 数据本身可能包含发布者估算或插补。

## 许可与署名

- 联合国 WPP 原始人口数据：**CC BY 3.0 IGO**，对应许可见以上完整元数据的 origins；OWID 整理部分为 CC BY 4.0。
- FAO 两项数据：**CC BY 4.0，并适用 [FAO Statistical Database Terms](https://www.fao.org/contact-us/terms/db-terms-of-use/en)**。保留 FAO 及 OWID 的署名；本项目并非 FAO 或联合国认可的产品。
- 上游文章、图片或完整说明文字没有复制进本仓库。小型 CSV 摘录保留的是公开统计值和来源实体名称。

建议署名：

> United Nations, Department of Economic and Social Affairs, Population Division (2024). World Population Prospects 2024, Online Edition. Processed by Our World in Data. Selected by Historical Atlas, accessed 27 December 2026.

> FAO. 2026. FAOSTAT: Land Use. Accessed 27 December 2026. https://www.fao.org/faostat/en/#data/RL . Licence: CC-BY-4.0. Processed by Our World in Data.

> FAO. 2025. FAOSTAT: Crops and livestock products. Accessed 27 December 2026. https://www.fao.org/faostat/en/#data/QCL . Licence: CC-BY-4.0. Processed by Our World in Data.

QCL 的版本标注保留来源元数据中的 2025，OWID 抽取时间则是 2026-11-23；这两个时间不是同一个概念。

## 复现与核验

仓库保留约 36 KB 的 `data/source-extracts/modern-selected.csv`，仅包含实际选中的 701 行。其列中的数值、实体名和年份来自下载 CSV 原文，没有再次估算。无需联网即可重建：

```bash
python3 scripts/import-modern-indicators.py
```

重新获取并核对完整原始 CSV：

```bash
python3 scripts/import-modern-indicators.py --download --cache-dir /tmp/atlas-modern-input
```

脚本核对完整文件 SHA-256、列名、年份范围、唯一键和精确提取结果，所有检查通过才写输出。上游更新导致哈希改变时会停止，需要核对新版本后更新校验值，不能静默混用。默认构建不会运行网络请求。

| 下载对象 | SHA-256 |
| --- | --- |
| population-and-demography.csv | `8331e05746576ca5008ca00e7b02257c05d789ab055c980971d4890db8c534c0` |
| cropland-area.csv | `af09d87ebb57927db3bc6c5da59c642c40e787f02b3c053cceef7d0e52929a81` |
| cereal-production.csv | `9ba91c407a2e519bd0263162e6490432faede162eafaf7f4e88d403cdaa39fcf` |
| modern-selected.csv | `9271660a76a8d1c39f01c12b9f3e06a96c9b965bebb4b45aa6644fbcacac967a` |

完整 CSV 下载 URL 在生成文件每个 `sources[].downloadUrl` 中；查询参数也是输入的一部分。输出约 505 KiB，包含逐条来源、范围、缺失标记说明和可比段。
