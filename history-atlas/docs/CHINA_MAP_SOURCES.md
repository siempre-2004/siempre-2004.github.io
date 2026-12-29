# 中国专题地图：来源、筛选与后续资料

初次核查：2026-12-27；1700年Dutch Formosa标签单项复核：2026-12-29。中国专题只在指定窗口内筛选有出处的既有要素，不自行绘制省、府、县界，不将现代国界套到古代。

## 本轮能直接使用的数据

采用 [André Ourednik 与贡献者的 historical-basemaps](https://github.com/aourednik/historical-basemaps)，固定版本 `2bc211ee968eef5706857a171e68c199ae47c80f`。上游仓库标注 GPL-3.0；本仓库已有 `licenses/historical-basemaps-GPL-3.0.txt`，衍生数据继续保留出处及该许可。上游的[数据许可澄清议题 #74](https://github.com/aourednik/historical-basemaps/issues/74)说明有人询问数据专用许可，本项目没有把它改称 CC0 或其他许可。

上游定位为世界、洲际尺度的历史政权及文化区域近似轮廓，不是中国历史行政区划的学术数据库。导入程序读取真实 [年份索引](https://raw.githubusercontent.com/aourednik/historical-basemaps/2bc211ee968eef5706857a171e68c199ae47c80f/index.json)，不存在的年份不生成。例如没有220年，200年不能改名为220年。

中国专题使用经纬度窗口 `[73, 15, 137, 54]`（西、南、东、北）。筛选与窗口相交的完整要素，包括周边地区；不按现代中国主权边界裁切，也不将此窗口称作历史疆域。排除下文明确列出的疑点要素，其余保留上游坐标及属性，不做0.1度简化，不四舍五入，不人工修边。这样仅减少原有显示管线造成的几何细节损失，不能提高上游的史学可信度。

本轮提供11个原始年份：200、600、900、1000、1100、1279、1300、1500、1600、1700、1800。300、700、1200、1400整年停用。900排除 `Tibetan Empire`；1000、1100排除 `Nan Chao`；1700排除 `Hong Kong`、`Post-Ming Warlords` 和 `Dutch Formosa`；1800排除 `Hong Kong`。现有11年共保留464个要素，记录7次明确排除；1700年保留36个要素。每次排除的原始名称、上游要素索引、原因和参考来源保存在manifest中。

**有疑点区域已留空，空白不是无人居住或无政权。** 删除疑点要素后没有补画、扩大邻接政权或替换标签。其他上游要素可能本来存在重叠，因此排除并不意味着每个受影响像素都完全空白；本项目没有为制造“洞”而裁改保留几何。

`data/china-atlas.json` 逐年记录上游地址、原始文件 SHA-256、输出 SHA-256、要素数、处理方式及质量提示。具体可展示年份、停用年份和原因以该文件为准。`scripts/import-china-basemaps.py` 可从固定上游重建；可用 `--cache-dir` 指向已下载原始文件，并通过 `--verify` 对照检查。

保留原有 `NAME`、`SUBJECTO`、`PARTOF`、`BORDERPRECISION` 等字段。上游部分要素没有名称，不能凭形状补政权名。`BORDERPRECISION` 是上游自己的分级，不代表本项目已验证历史边界；即使值为3，也不能据此宣称某条古代边界已被精确测定。

## 已发现的具体问题

| 上游年份 | 直接检查到的标签 | 复核与处理依据 |
| --- | --- | --- |
| 300 | `Han Zhao` | 剑桥大学出版社《剑桥中国史》第二卷官方[年代表](https://assets.cambridge.org/97811070/20771/frontmatter/9781107020771_frontmatter.pdf)列前赵为304—329年；停用该中国快照，不将标签改成另一政权。 |
| 700 | 中原要素仍为 `Sui Empire` | 同一剑桥年代表列隋为581—618年；停用该候选快照。 |
| 1000、1100 | 云南要素仍为 `Nan Chao` | 故宫研究材料[南诏、大理绘画相关页面](https://www.dpm.org.cn/Uploads/pdf/1915/T00044_00.pdf)说明南诏902年结束，937年大理建立。排除该要素，不用简单改名来暗示两者疆域完全相同。 |
| 1200 | 华北要素仍为 `Liao` | 大都会艺术博物馆[1000—1400年中国年表](https://www.metmuseum.org/zh/toah/ht/07/eac)区分辽、金、南宋；辽的结束年为1125年。停用该中国快照。 |
| 1400 | 华北、江南等处仍为 `Great Khanate` / `Mongol Empire` | [同一博物馆明代说明](https://www.metmuseum.org/essays/ming-dynasty-1368-1644)列明代1368—1644年。停用该中国快照。 |
| 900 | 存在 `Tibetan Empire` 的概括性整区标签 | [大都会艺术博物馆喜马拉雅年表](https://www.metmuseum.org/pt/toah/ht/06/ssh)指出9世纪中叶帝国分裂、王朝结束。排除该整区标签，不重建后继地方势力。 |
| 1700、1800 | 香港被作为独立 `Hong Kong` 要素处理；1700另有 `Post-Ming Warlords` | 排除这些要素；[香港年报历史章](https://www.yearbook.gov.hk/2017/en/pdf/E22.pdf)区分1841—1842年后的建制背景，[故宫“三藩”史料](https://www.dpm.org.cn/court/event/160317.html)说明战争1681年结束。上游未解释其1700年“明后割据势力”究竟所指何者，不能据此补画。 |
| 1700 | `Dutch Formosa` | 中央研究院臺灣史研究所《臺灣史研究》18(1)刊载曾華璧的[论文摘要](https://www.ith.sinica.edu.tw/quarterly_history_look.php?id=586&l=c&print=print)，明确将荷兰殖民福尔摩沙阶段列为1624—1662年；[臺史博官方讲座说明](https://event.culture.tw/mocweb/reg/NMTH/Detail.init.ctr?actId=40051)亦列这一时期。1700年标签存在年代冲突，因此排除该要素，未补画、改名或修改其他要素。 |

上述检查不是全部要素的学术审定。地图只能展示已经明确标出的近似内容。已停用年份不能用相邻年份或全球版同年错图静默补齐；人口、耕地的原始观测数据仍可单独展示。

## 更详细的学术数据为何暂未直接导入

| 资料 | 覆盖与层级 | 可获取形式 | 再分发核查及本轮用途 |
| --- | --- | --- | --- |
| [CHGIS V6：哈佛／复旦](https://chgis.fas.harvard.edu/data/chgis/v6/) | 项目时间范围221 BCE—1911 CE；时间序列记录地名、行政归属及变化。另有1820、1911切片，不等于所有年份都有全国县界。 | GIS矢量面与治所点；V6重点更新县、府。 | 官方明确仅供学术研究，禁止商业、转售与再分发。本项目链接官方检索，不把其文件或改格式版本写入公开仓库。 |
| [复旦 CHGIS 数据下载目录](https://yugong.fudan.edu.cn/CHGIS/sjxz.htm) | 目录包括政权、省、府界，县级治所；时间序列的县界特别列福建。1820有省府界、县治与村镇；1911另列县界。 | 时间序列与分年GIS图层；须区分点和面。 | [复旦版权声明](https://yugong.fudan.edu.cn/CHGIS/bqsm.htm)要求非商业学术／教育用途；未经书面同意不可通过网络再发布。不能把“可下载”解释为可打包进网站。 |
| [谭其骧《中国历史地图集》／中研院 CCTS](https://ccts.sinica.edu.tw/copyright.html) | 八册图集的朝代切片，包含行政疆域、聚居地等；并非逐年连续图层。 | 中研院提供GIS系统及[WMTS浏览服务](https://gis.sinica.edu.tw/ccts/)，可见唐代道州界等图层。 | 数字矢量版由中研院与中国社科院共同持有版权；[CCTS最终用户协议](https://ccts.sinica.edu.tw/download/CCTS_user_agreement.pdf)限制转让、再授权及分送。不是开放矢量再分发许可；本项目不抓取瓦片、不描摹未授权边界。 |
| [Hartwell China Historical GIS](https://chgis.fas.harvard.edu/data/hartwell/) | 官方项目史列742、1080、1200、1280、1391；唐至明行政单位近似形状。不同说明出现邻近年份差异，必须以实际包内图层为准。 | [Harvard Dataverse，DOI 10.7910/DVN/29302](https://dataverse.harvard.edu/dataset.xhtml?persistentId=doi:10.7910/DVN/29302)提供GIS数据。 | 本次官方落地页需浏览器验证，API返回403，未取得具体包内许可证；不能仅凭外部目录的CC0标记认定可再分发。因此未导入。 |

Hartwell还存在独立的数据适用性限制：[哈佛项目史](https://chgis.fas.harvard.edu/pages/history/)说明它主要以现代县界拼合、切分来近似历史行政区，并指出这些边界并非CHGIS的史料考证成果。即使以后确认许可，仍应单列“现代县界拼合的历史区域模型”，不能称为精确宋代府县界。

## 已核对的论文与下一步用法

1. 潘威、孙涛、满志敏：《GIS进入历史地理学研究10年回顾》，《中国历史地理论丛》2012年27卷第1期，11—17页。[期刊官方／知网技术平台摘要与参考文献](https://zgld.cbpt.cnki.net/portal/journal/portal/client/paper/d3eff68ee94e36d7bb32b204fc6731b1)。本次仅读取公开摘要和书目；全文入口仍指向知网，未绕登录或付费入口。可用于确定历史河道、区域重建及格网方法的研究方向，不能据此获得论文附图的再发布许可。
2. 路伟东：《CHGIS数据模型与千年尺度完整时间序列空间基础数据——以1912—1949县级治所点数据为例》，《历史地理》第33辑，2016年，269—279页。[复旦官方书目与摘要](https://msroad.fudan.edu.cn/index.php/results/show/14)，[官方公开论文](https://msroad.fudan.edu.cn/attachments/2019/03/1552532106420f3d2a611b51b7.pdf)。为后续地名沿革采用“记录有效期、治所迁移、上下级归属”提供方法依据；县级治所点不是县界面。
3. [CHGIS数据库设计](https://chgis.fas.harvard.edu/pages/database/)与[时间序列使用方法](https://chgis.fas.harvard.edu/pages/howto/)：后续详细资料应至少保存原始ID、起止年、行政层级、空间对象类型、出处及坐标精度，不能把同名异地或治所迁移合并成一个永久点。

后续可执行顺序：先选宋代一省或一个府的小范围，按上述书目定位有明确出处的治所点及沿革；逐条核验数据许可，取得公开再分发允许后再导入。每条记录保留来源、有效期、坐标依据和不确定性。行政边界须有可用的矢量授权或独立可复核的制图过程；在此之前不绘制看似完整的府县分区。粮食主题仍使用已列明来源的统计或重建值，不由疆域面积推算古代粮食产量。
