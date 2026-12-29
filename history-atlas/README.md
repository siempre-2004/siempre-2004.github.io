## 中国专题 v0.6

- 11 个时期入口，分别说明疆域变化、并行政权、人口土地口径与关键转折；没有合格地图的时期保留缺口。
- 16 个中国及周边疆域快照；新加前200、前1、100、400、800。中文区域标签和可点击图例，不改原几何。
- 新增10条战争/战和事件，连同既有靖康之变共11条战争记录；提供双方、经过、结果与原文，地点仅近似。
- 新增3项人口耕地研究、67行观测；支持地区/年份切换，不同研究独立显示，古代粮食空缺不推算。
- 手机固定快捷入口；按手机宽度适配中国视角，图表换年不强制跳回地图。
- [地图核对记录](docs/CHINA_MAP_SOURCES.md)、[时期与战争来源](docs/CHINA_PERIOD_SOURCES.md)、[人口土地研究](docs/CHINA_STATISTICAL_STUDIES.md)。

# 时图 · Historical Atlas

把地图沿时间展开，对照疆域、人口、农业与历史事件的变化。

这是一个以**理解历史变化**为目标的个人历史地图项目。世界疆域是浏览入口，现已接入人口、农作物用地与谷物产量，后续继续加入粮价、运输与战争资料。每项指标保留真实的统计范围、年代、来源和不确定性。界面以中文为主，保留数据里的原始地名。

## 当前版本 v0.5

- 10 个世界疆域快照：100、600、1000、1200、1279、1492、1700、1815、1914、1938。
- 拖动时间轴、按节点播放，切换世界、东亚、欧洲和中国地区。
- 两年份并排对照，地图位置联动。
- 疆域点击详情、地名与事件搜索，以及可开关的事件图层。
- 9 个带出处的入门事件，包含靖康之变、黑斯廷斯、滑铁卢与索姆河；坐标只作区域定位。
- 地图数据、Leaflet 和样式都随仓库提供，浏览不依赖外部瓦片、CDN、API key 或登录。
- 手机布局、键盘操作和分享视图链接。

**这不是逐年完整世界地图，也不是已考证的战争模拟。** 时间轴间隔不等长。世界模式提供 10 个快照，中国专题另有经初筛的地区快照；无对应快照的年份显示地理参照与指标，并明确标示缺少疆域图层。边界精度有限，原始数据仍有错误；事件年份也不一定等于当前地图年份。地图上的颜色用来区分区域，不表示同色区域必然属于同一政权。

## 界面与浏览

- 深色地图与暖金年代，按地区切换、两期并排对照，保留独立年份。
- “全屏地图”仅保留地图、图层和时间轴。退出按钮或 Escape 恢复原页面；手机可用。
- 中国专题、历史画作和人口农业图表直接进入，较长的方法说明折叠阅读。
- 静态资源使用相对路径，无外部字体、瓦片或 CDN 依赖，可以部署在独立站点或子目录。

## 中国研究专题

- 中国模式使用单独的地区数据，保留上游原始几何细节，并按固定版本与排除规则生成；更细的线条不代表更高的史学确定性。
- 11 个地区快照：200、600、900、1000、1100、1279、1300、1500、1600、1700、1800。中心政权年代冲突的年份停用；局部疑点要素留空，逐项说明，空白不等于无政权。
- 政区与都城、人口南迁、耕地与农业、战争与交通四类主题。节点年代和所示地图年代分别标明；地点只是区域定位，不是复原行军线或古城址测量。
- 知网承办的期刊官网摘要、地理学期刊全文与博物馆资料分别标注阅读范围。论文索引保留作者、年份、研究范围和原文入口。
- 北宋 976、997、1066、1078 年人口与耕地单独画图，可切换年份查看人均耕地。数据来自何凡能、李美娇、刘浩龙（2016）的研究重建，不是原始普查。作者方法包含插值与校正，本站没有补出中间年份。
- 北宋案例与全球面板 China 的地域口径不同，不拼接序列。粮食产量仍缺失，不由面积推算。

详见 [中国研究来源](docs/CHINA_RESEARCH.md) 和 [中国地图来源及筛选记录](docs/CHINA_MAP_SOURCES.md)。未重发 CHGIS 受限制的州县数据，也未复制论文中的地图或图表。

## 图片与变化视图

- 三个真实图片专题：宋代城市背后的人口与土地（1000→1100）、欧洲一个世纪（1815→1914）、世界谷物产量（1961→2024）。点击图片直接切换地区、主年份、对比年份和指标。
- 图片采用《清明上河图》局部、滑铁卢绘画和《收割者》的公有领域 / CC0 数字图像；本地提供，三张合计约 553 KB。每张附作者、作品年代、来源和使用说明，绘画不是选定年份的精密实景证据。
- 地图下方的“变化一览”扩大指标与趋势呈现。三个图同时展示人口、农作物用地、谷物产量；点可点击，左右键可浏览，回车切换到真实记录年份。
- 两期条形使用相同指标、同一零起点尺度。只有来源、单位、统计范围、类型与可比段一致时才显示增减；2024 人口缺失与欧洲 1992 年农业口径变化不会生成误导性增长率。
- 趋势支持当前时代/比较时段、现代、全部资料，空缺与来源变化保留断线。手机布局包含可收起的事件说明。

交互参考 [Our World in Data、Gapminder、David Rumsey 与 Omniatlas](docs/VISUAL_REFERENCES.md)，图片出处见 [IMAGE_SOURCES.md](docs/IMAGE_SOURCES.md)。本项目自行实现界面，未复制这些网站的地图资产。

## 已接入人口与农业数据

当前打包 **1,418 条来源记录**，切换年份和地区时，三个指标卡与趋势图同步更新；两年份对照会显示两列数值。浏览不需要在线请求第三方数据。

| 指标 | 世界、欧洲、中国地区 | 东亚 |
| --- | --- | --- |
| 人口 | 100–2023，早期节点稀疏，近代含上游估计 | 暂缺 |
| 农作物用地 | 100–2024，早期为 HYDE 重建；1961 年起 FAO 年度序列 | 1961–2024 |
| 谷物产量 | 1961–2024 年度序列 | 1961–2024 |

- **缺失就是缺失**：当前年无记录时显示“该年缺失”。如附邻近参考，保留真实年份及年差，不将其当作当前年数值。2024 年人口、古代谷物产量均保留缺失。
- 农作物用地包含可耕地和永久作物用地，不等同于狭义耕地。谷物为原粮口径，稻谷按带壳重量计，不包含豆薯等全部粮食。
- 指标采用数据源的地理统计范围，点击历史政权不会把整区总量分配给该政权。现代 China 为大陆统计范围；古代不是某王朝总量。
- 趋势图在来源、统计范围、可比段变化及较大资料间隔处断开；欧洲农业 1992 年口径变化已单独分段。图线不表示补出了缺失年。
- 来源是 HYDE 3.3 人口、HYDE 3.5 土地利用、Gapminder v7、UN WPP 2024 与 FAOSTAT，经 OWID 整理。统计序列中可能含估计，不能称为全部实测。

详见[指标与界面规则](docs/HISTORICAL_INDICATORS.md)、[历史来源](docs/HISTORICAL_DATA_SOURCES.md)、[现代来源](docs/MODERN_DATA_SOURCES.md)。HYDE 3.5 许可在发布方与 OWID 元数据间存在标注差异，已完整保留，不将第三方数据重新许可为 MIT。

## 本地打开

安装 Python 3 后，在项目目录运行：

```bash
python3 -m http.server 4173
```

Windows 可使用 `py -m http.server 4173`。浏览器打开 <http://localhost:4173>。不要双击 `index.html` 以 `file://` 打开，浏览器会拦截本地数据请求。网站运行本身不需要安装 npm 包。

## 开发与检查

```bash
npm ci
npm run validate
npm test
npx playwright install chromium
npm run test:browser
```

如果已有系统 Chromium，可设置 `ATLAS_CHROMIUM_PATH=/path/to/chromium` 后运行浏览器测试。CI 会检查数据完整性与核心交互。格式校验通过不等于史实已经正确。

人口与农业数据可从仓库内冻结的 CSV 摘录离线重建（仅 Python 标准库）：

```bash
python3 scripts/import-historical-indicators.py --verify
python3 scripts/import-modern-indicators.py
npm run data:merge
npm run validate
```

可选的疆域数据重建工具：

```bash
python3 -m pip install -r scripts/requirements.txt
python3 scripts/import-basemaps.py
```

工具使用固定上游提交，并记录原始及衍生文件校验值。第一次运行网站不需要重新下载数据。

## 数据与项目资料

| 内容 | 文件 |
| --- | --- |
| 历史网站与开源项目比较 | [docs/REFERENCES.md](docs/REFERENCES.md) |
| 数据来源、精度和新增数据约定 | [docs/DATA_POLICY.md](docs/DATA_POLICY.md) |
| 快照清单、固定版本、处理方式与校验值 | [data/snapshots.json](data/snapshots.json) |
| 事件与逐条参考来源 | [data/events.json](data/events.json) |
| 第三方素材与软件许可 | [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) |
| 指标数据与覆盖清单 | [data/indicators.json](data/indicators.json) |
| 历史指标来源与许可 | [docs/HISTORICAL_DATA_SOURCES.md](docs/HISTORICAL_DATA_SOURCES.md) |
| 现代指标来源与许可 | [docs/MODERN_DATA_SOURCES.md](docs/MODERN_DATA_SOURCES.md) |
| 图片与专题来源 | [docs/IMAGE_SOURCES.md](docs/IMAGE_SOURCES.md) |
| 视觉与交互参考 | [docs/VISUAL_REFERENCES.md](docs/VISUAL_REFERENCES.md) |
| 下一阶段 | [docs/ROADMAP.md](docs/ROADMAP.md) |

疆域来自 André Ourednik 与贡献者的 [historical-basemaps](https://github.com/aourednik/historical-basemaps)，遵循上游 GPL-3.0；经过 0.10° 几何简化和三位小数坐标处理，仅适合世界／大陆尺度。现代陆地轮廓由公共领域的 [Natural Earth](https://www.naturalearthdata.com/) 提供，只作位置参照。原始应用代码 MIT，Leaflet BSD-2-Clause；各自许可不可互相替代。

## 部署

独立访问入口：<https://siempre-2004.github.io/history-atlas/>。无需 ChatGPT 账号。该站点使用现有 GitHub Pages 发布，属于境外托管，尚未对中国大陆各运营商完成实测。

Sites 预览与备份：<https://shitu-historical-atlas.zhehanhu.chatgpt.site>。独立源码仓库维持原访问设置，发布资源在作品集仓库的 `history-atlas/` 子目录；不修改作品集首页。

这是静态站点。运行 `npm run build` 后将 `dist/` 部署到静态托管服务。当前 Sites 发布保留地图、图片、代码、出处与许可；浏览器无需连接第三方 CDN 或在线数据 API。国内不同网络的访问速度仍需实测，公开访问不等于国内线路加速。
