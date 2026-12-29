# 中国朝代与战争导览：来源和编辑约定

核对日期：2026-12-29。对应 `data/china-periods.json`、`data/china-wars.json`。

本轮新增11个朝代／并立时期导览、10个战争与战和节点。旧 `events.json` 的靖康之变保留，新增文件中不再重复。介绍为项目原创概述，没有复制论文、展览图版或战役图。

## 如何读这些内容

- 朝代导览不是一套连续边界。建国、统一、迁都、退位分别记录；南宋与元、明与清等时期会重叠。
- 秦按国博展陈采用前221—前206年；汉按称帝节点从前202年开始。两汉期间新朝等过渡不会被当作汉朝连续统治；本轮未把每个过渡单独做成导航卡。
- 五代907—960年是分期标签，明确注明960年不代表十国同时消失。元用1271年定国号、1279年南宋灭亡两个节点；清用1636、1644、1912三个节点。
- `mapYearCandidates` 只引用可用的实际快照。秦、五代、南宋中期目前没有对应图，保留空数组；不以邻近朝代图冒充。
- 人口／耕地只在区域、单位、统计方法一致时才能比较。朝代卡的人口土地说明不产生新数值；定性农业繁荣也不换算成粮食产量。
- 战争均用年份，不伪造现代历法下的具体日期。安史之乱为755—763年战乱，澶州交战与和议为1004—1005年过程。
- 坐标是依据地名人工设置的区域中心。赤壁明确保留战址争议；崖山和鄱阳湖不重建古岸线。没有使用点位反推战场边界、行军路线或军队位置。
- 不采纳未经交叉验证的兵力、死亡数、因果断言或“最大”等宣传性排名。

## 本轮逐条核对

| 内容 | 来源 | 实际使用范围 |
| --- | --- | --- |
| 秦 | nmc-qinhan | 朝代分期、政权并立、转折与资料口径；无新增数值 |
| 两汉 | nmc-qinhan | 朝代分期、政权并立、转折与资料口径；无新增数值 |
| 魏晋南北朝 | nmc-weijin, nmc-suitang, dpm-feishui | 朝代分期、政权并立、转折与资料口径；无新增数值 |
| 隋 | nmc-suitang | 朝代分期、政权并立、转折与资料口径；无新增数值 |
| 唐 | nmc-suitang, ccpo-anshi | 朝代分期、政权并立、转折与资料口径；无新增数值 |
| 五代十国 | met-five-chronology, nmc-suitang | 朝代分期、政权并立、转折与资料口径；无新增数值 |
| 北宋 · 辽 · 西夏 | nmc-songyuan, met-songyuan-chronology, dpm-xixia, he-2016-song-series, zhang-2024-chanyuan | 朝代分期、政权并立、转折与资料口径；无新增数值 |
| 南宋 · 金 · 西夏 | nmc-songyuan, met-songyuan-chronology, canal-linan, jiangmen-yamen | 朝代分期、政权并立、转折与资料口径；无新增数值 |
| 元 | nmc-songyuan, met-songyuan-chronology, chiculture-dynasty-dates | 朝代分期、政权并立、转折与资料口径；无新增数值 |
| 明 | nmc-mingqing, li-2020-ming-land, dpm-beijing-1644 | 朝代分期、政权并立、转折与资料口径；无新增数值 |
| 清 | nmc-mingqing, dpm-beijing-1644, ccc-qing, chiculture-dynasty-dates, csgpc-qing-atlas, li-2012-qing-land | 朝代分期、政权并立、转折与资料口径；无新增数值 |
| 长平之战 | gaoping-changping | 年代、双方、结果与区域定位；不采用兵力伤亡 |
| 赤壁之战 | chiculture-chibi | 年代、双方、结果与区域定位；不采用兵力伤亡 |
| 淝水之战 | dpm-feishui | 年代、双方、结果与区域定位；不采用兵力伤亡 |
| 安史之乱 | ccpo-anshi, nmc-suitang | 年代、双方、结果与区域定位；不采用兵力伤亡 |
| 澶州交战与澶渊之盟 | zhang-2024-chanyuan, zhao-1981-chanyuan | 年代、双方、结果与区域定位；不采用兵力伤亡 |
| 崖山海战 | jiangmen-yamen | 年代、双方、结果与区域定位；不采用兵力伤亡 |
| 鄱阳湖之战 | dpm-poyang | 年代、双方、结果与区域定位；不采用兵力伤亡 |
| 土木之变 | dpm-tumu | 年代、双方、结果与区域定位；不采用兵力伤亡 |
| 萨尔浒之战 | dpm-saerhu | 年代、双方、结果与区域定位；不采用兵力伤亡 |
| 山海关之战 | dpm-beijing-1644 | 年代、双方、结果与区域定位；不采用兵力伤亡 |

## 来源目录

### nmc-qinhan

[古代中国 · 秦汉时期](https://www.chnmuseum.cn/portals/0/web/zt/gudai/detail4.html) · 中国国家博物馆基本陈列

读取级别：`open`。已读官方展陈全文的王朝更替、制度与经济部分；用于历史背景，不是人口统计表或边界数据。

### nmc-weijin

[古代中国 · 三国两晋南北朝时期](https://www.chnmuseum.cn/portals/0/web/zt/gudai/detail5.html) · 中国国家博物馆基本陈列

读取级别：`open`。已读官方展陈关于多政权并立、人口迁徙与南方经济的说明。

### nmc-suitang

[古代中国 · 隋唐五代时期](https://www.chnmuseum.cn/portals/0/web/zt/gudai/detail6.html) · 中国国家博物馆基本陈列

读取级别：`open`。已读第一、二、五单元；不从定性农业叙述推算耕地或粮食产量。

### nmc-songyuan

[古代中国 · 辽宋夏金元时期](https://www.chnmuseum.cn/portals/0/web/zt/gudai/detail7.html) · 中国国家博物馆基本陈列

读取级别：`open`。已读政权并立、经济与度量衡部分；叙述不表示这些政权具有相同统计口径。

### nmc-mingqing

[古代中国 · 明清时期](https://www.chnmuseum.cn/portals/0/web/zt/gudai/detail8.html) · 中国国家博物馆基本陈列

读取级别：`open`。已读明朝建立、农业、清朝边疆与晚清部分；未复制展陈图像。

### met-songyuan-chronology

[China, 1000–1400 A.D.](https://www.metmuseum.org/toah/ht/07/eac.html) · The Metropolitan Museum of Art · Heilbrunn Timeline

读取级别：`open`。仅核对北宋、南宋、金、元、明的年代与1271年改国号；未采用该页其他有争议的史事细节。

### met-five-chronology

[China, 500–1000 A.D.](https://www.metmuseum.org/toah/ht/06/eac.html) · The Metropolitan Museum of Art · Heilbrunn Timeline

读取级别：`open`。仅核对隋唐与五代的分期及政权并立；战争起讫另用独立资料核验。

### dpm-xixia

[西夏](https://www.dpm.org.cn/lemmas/244478.html) · 故宫博物院词条

读取级别：`open`。已读官方词条，核对1038年建国及宁夏、陕北、甘肃西北、青海东北等大体地域；不能据此描出年度边界。

### canal-linan

[梦粱临安——南宋杭州城](https://www.grandcanalmuseum.cn/yunboxinwen/1049.html) · 扬州中国大运河博物馆，2025-09-26

读取级别：`open`。已读官方展览说明，核对1127年东京失陷、1138年临安成为统治中心及水运供应。

### dpm-beijing-1644

[清廷迁都北京](https://www.dpm.org.cn/court/event/159873.html) · 故宫博物院 · 宫廷历史

读取级别：`open`。已读正文与皇太极附注，核对1636年改国号、1644年山海关交战与迁都；未使用页面的戏剧化动机解释。

### csgpc-qing-atlas

[从通代到断代的历史性跨越——《清史地图集》的来龙去脉](https://www.csgpc.org/detail/27067.html) · 中国测绘学会 · 地图集编纂说明

读取级别：`open`。已读编纂说明，核对四个全国断面1795、1840、1894、1911及将军辖区、土司等不同管理类型；未复制地图或取得其矢量边界。

### ccc-qing

[清朝](https://www.ccc-paris.org/zh/发现中国/清朝/) · 巴黎中国文化中心

读取级别：`open`。仅使用1636、1644、1912等年代和清前期扩张的概述；不采用文学艺术评价。

### chiculture-dynasty-dates

[清帝逊位及中国帝制结束](https://www.chiculture.org.hk/index.php/sc/photo-story/2169) · 中国文化研究院 · 灿烂的中国文明

读取级别：`open`。已读关于朝代起讫习惯、1912年2月12日清帝退位的说明；建国、入关、退位分别处理。

### he-2016-song-series

[北宋路域耕地面积重建及时空特征分析](https://www.geog.com.cn/article/2016/0375-5444/0375-5444-71-11-1967.shtml) · 地理学报，71(11)，1967—1978页

读取级别：`full`。已读公开全文第2—4节及表4。编辑部声明限定学术交流、科研教学等非商业用途；本站仅提取8个事实数值并原创说明，未复制论文全文、地图或图表。

### li-2020-ming-land

[明代省域耕地数量重建及时空特征分析](https://www.dlyj.ac.cn/article/2020/1000-0585/1000-0585-39-2-447.shtml) · 地理研究，39(2)，447—460页

读取级别：`abstract`。已核对期刊官网摘要与书目；本次方法概述仅限摘要范围，未提取正文中的省域数值。

### li-2012-qing-land

[清代西南地区耕地空间格局网格化重建](https://www.progressingeography.com/CN/abstract/article/1007-6301/13433) · 地理科学进展，31(9)，1196—1203页

读取级别：`abstract`。官网期刊目录及直接请求文章页均读到摘要；PDF读取未成功，未据未读全文提取具体数值。

### dpm-feishui

[淝水之战](https://www.dpm.org.cn/lemmas/240507.html) · 故宫博物院词条

读取级别：`open`。已读官方词条，核对383年前秦与东晋交战、晋军获胜；不采用百万兵力等未经交叉核验的量级。

### ccpo-anshi

[中国历史学与教笔记 · 隋唐](https://www.ccpo.gov.hk/media/2025/10/中國歷史學與教筆記-隋唐篇_梁偉傑教師_2025.pdf#page=21) · 梁伟杰，香港中华文化推广办公室公开教学资料，2025年，印刷页20—21

读取级别：`full`。已读公开PDF有关安史之乱起讫、参战方、范阳起兵与结局的表格；与国博唐朝介绍交叉核验。仅保留年份，不将传统历日换算结果当作精确现代日期。

### zhang-2024-chanyuan

[再论澶渊之盟](https://www.zzxk1979.cn/Uploads/PdfFile/2024-03-01/65e14e2f0cf60.pdf#page=127) · 张希清，《中州学刊》2024年第1期，125—132页

读取级别：`full`。已读期刊官网PDF中的景德元年战事、和议条款及影响段落。作者对盟约性质有解释立场；本项目只概述交战、议和与边境关系，不把评价当作唯一结论。

### jiangmen-yamen

[宋元崖门海战文化旅游区](https://www.jiangmen.gov.cn/newzjqx/lyzy/lyjd/qxwh/content/post_3545767.html) · 江门市文化广电旅游体育局，2026-09-02

读取级别：`open`。已读官方遗址介绍，仅采用1279年、宋元交战及南宋覆亡；位置为新会崖门周边，未使用旅游宣传中的排名。

### gaoping-changping

[高平：长平之战](https://www.sxgp.gov.cn/zjgp/gpgs_427/202411/t20241107_2058524.shtml) · 高平市人民政府网转载《山西日报》，2024-11-07

读取级别：`open`。已读正文，使用前260年、秦赵双方与秦胜等基本信息；不采用精确兵力、死亡数及反事实评价。

### chiculture-chibi

[奠定三国鼎立的关键一役——赤壁之战](https://www.chiculture.org.hk/sc/china-five-thousand-years/3980) · 陈佳荣，中国文化研究院，2024-01-08

读取级别：`open`。已读正文，采用208年、孙刘与曹操、长江中游战区及孙刘胜利；不复制小说桥段或伤亡数字；保留战场定位争议。

### zhao-1981-chanyuan

[对《重评“澶渊之盟”》有关史实的两点意见](https://xnzs.cbpt.cnki.net/portal/journal/portal/client/paper/85540462d1b7928a0e6cd218a76fd7b7) · 赵兴愚，《西南民族学院学报》1981年第4期，36—41页

读取级别：`abstract`。已读期刊官网公开摘要，核对1005年停战和议；全文需CNKI，未读取。

### dpm-poyang

[洪武皇帝 · 陈友谅](https://www.dpm.org.cn/court/lineage/226244.html) · 故宫博物院 · 帝王世系

读取级别：`open`。已读陈友谅条目，核对1363年鄱阳湖决战、朱元璋取胜及陈友谅死亡；不采用页面其他年代讹误。

### dpm-tumu

[景泰皇帝 · 土木之变](https://www.dpm.org.cn/court/lineage/226260.html) · 故宫博物院 · 帝王世系

读取级别：`open`。官方HTML直接读取成功；核对1449年、土木堡在今怀来东、明英宗被俘及于谦应对，不采用兵力和伤亡数。

### dpm-saerhu

[萨尔浒之战](https://www.dpm.org.cn/lemmas/241392.html) · 故宫博物院词条

读取级别：`open`。已读词条，采用1619年、明与后金、分路进攻及后金取得主动；不采用精确兵力或死亡数。

## 读取与校核边界

- 新增来源均已打开正文、PDF或公开摘要。故宫“景泰皇帝”页面在检索工具内打开失败，但通过公开HTML直接请求成功，读到了土木之变和于谦相关段落。
- 3项人口土地论文引用沿用项目此前验证记录：北宋全文数据表、明代公开摘要、清代西南公开摘要；本文件没有扩张其读取层级或新增数值。
- 《中州学刊》2024年第1期官网PDF中，张希清文在印刷页125—132；本轮核对了开篇、景德元年战事、和议条款及性质影响部分。期刊观点不等同于唯一解释。
- 中国文化研究院赤壁文章署名陈佳荣，使用基本战事而不使用其未独立核验的伤亡总量；地理争议保留在事件说明。
- 大都会艺术博物馆年表仅用于相互核对的朝代分期。未采用其中将安史之乱缩写成755—759年、把宋徽宗遭遇与蒙古混写等明显有问题的叙述。
- 国博、故宫、地方政府网站也可能存在笔误。本轮保留可交叉核对的基础事实，避免把机构名称当作每个细节都正确的保证。
- 未获取《清史地图集》的版权许可或矢量数据；仅引用编纂方法说明，不能声称本网站已接入其精细边界。
