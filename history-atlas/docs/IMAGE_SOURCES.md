# 历史主题图片来源

核对与下载日期：2026-12-27。主题配置见 `data/visual-stories.json`，图片位于 `assets/history/`。三张均为真实作品的既有数字图像，没有使用生成图像。下载的是来源机构已有的小尺寸版本，未在本项目内裁切、调色或重绘。

图片提供视觉背景，人口、耕地和谷物产量来自独立数据来源；绘画不作为疆域、战线、人口或产量的精确测量证据。主题的比较年份与图片创作年份分开标注。数据卡仍须展示实际观测年份：例如1279年可能只对应附近年份的人口重建值，不能把该值改写成1279年的记录。

| 本地文件 | 作品与作者 | 作品年代 | 许可或公有领域依据 | 尺寸 / 文件大小 |
| --- | --- | --- | --- | --- |
| `assets/history/qingming-bridge.jpg` | 《清明上河图》原作虹桥局部；张择端 | 北宋，约12世纪，确切创作年未定 | Commons 标注 PD-Art / PD-old-100；公有领域作品的忠实数字复制 | 960 × 480；225,476 bytes |
| `assets/history/waterloo-sadler.jpg` | 《滑铁卢战役》；William Sadler II | 来源页面标注1815年6月 | Commons 标注 PD-Art / PD-old-100-expired | 960 × 591；211,097 bytes |
| `assets/history/harvesters-bruegel.jpg` | 《收割者》（The Harvesters）；Pieter Bruegel the Elder | 1565年 | 博物馆作品页及 API 标注 Public Domain / `isPublicDomain: true`；开放图像按 CC0 提供 | 600 × 442；116,837 bytes |

三张合计553,410 bytes，每张均小于350 KB。前两张的 Public Domain Mark 用于标识公有领域状态，并非额外的版权许可。仓库代码许可不改变图片各自的状态；继续保留作者、来源与许可标识。

## 1. 清明上河图：宋代城市主题

- 来源页：[Wikimedia Commons — Along the River During the Qingming Festival (detail of original)](https://commons.wikimedia.org/wiki/File:Along_the_River_During_the_Qingming_Festival_(detail_of_original).jpg)
- 下载链接：[Commons 官方960像素缩略图](https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Along_the_River_During_the_Qingming_Festival_%28detail_of_original%29.jpg/960px-Along_the_River_During_the_Qingming_Festival_%28detail_of_original%29.jpg)
- 许可状态标识：[Public Domain Mark 1.0](https://creativecommons.org/publicdomain/mark/1.0/)
- 作者：张择端（1085—1145）；原作藏于故宫博物院。
- 采用的是宋代原作局部，不是清代重绘本。上游文件本身已有局部选择及亮度、对比度处理；本项目直接下载已有缩略图。
- 来源页面结构化日期出现“1085”，与页面列出的作者出生年相同，不能据此确定作品创作年。本项目采用“北宋，约12世纪；确切创作年未定”，不将1085写作创作年。
- 用于1000→1100、中国地区人口与土地主题，默认显示人口，可切换耕地。图像为约12世纪作品，说明的是宋代城市生活的视觉背景，不宣称画面准确描绘1000年或1100年的街市，也不把统计地区“中国”解释为某一朝代实际疆域。这两个节点均有对应的历史人口和耕地重建记录。
- SHA-256：`06c8aa10fe67305c790a8bf5c60ccd7be905709ed7d9cfddbeed8c1a497035d7`

## 2. 滑铁卢：欧洲1815→1914主题

- 来源页：[Wikimedia Commons — Battle of Waterloo 1815 (cropped)](https://commons.wikimedia.org/wiki/File:Battle_of_Waterloo_1815_(cropped).jpg)
- 下载链接：[Commons 官方960像素缩略图](https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Battle_of_Waterloo_1815_%28cropped%29.jpg/960px-Battle_of_Waterloo_1815_%28cropped%29.jpg)
- 许可状态标识：[Public Domain Mark 1.0](https://creativecommons.org/publicdomain/mark/1.0/)
- 作者：William Sadler II（1782—1839）；来源页面日期字段为1815年6月。本项目保留“来源标注”限定，不把该字段当作独立考证后的准确绘制日期。
- 来源文件已裁切，本项目未再裁切。
- 用于1815→1914、欧洲地区人口主题。绘画是对1815年战役的艺术再现，不作为精确军队位置、战线、伤亡或边界资料；人口变化与战争的因果关系也不能仅凭两期对比得出。
- SHA-256：`7fc5ffcd392b28b8204c6d9a75bbe41ccb6cbd24851e4fc3f553241509bb91f4`

## 3. 收割者：现代谷物生产主题

- 来源页：[The Metropolitan Museum of Art — The Harvesters](https://www.metmuseum.org/art/collection/search/435809)
- 官方 API：[作品435809的机器可读记录](https://collectionapi.metmuseum.org/public/collection/v1/objects/435809)
- 下载链接：[博物馆 `primaryImageSmall`](https://images.metmuseum.org/CRDImages/ep/web-large/DP119115.jpg)
- 作者：Pieter Bruegel the Elder；年代：1565年；馆藏记录：Rogers Fund, 1919。
- 许可：[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)；政策依据：[The Met Open Access](https://www.metmuseum.org/hubs/open-access)。作品页标注 Public Domain，官方 API 的 `isPublicDomain` 为 `true`。
- 用于1961→2024、世界谷物生产主题。图像明确标作1565年的传统农业绘画，不是这两个现代年份的农田实拍。现代产量来自 [FAOSTAT QCL](https://www.fao.org/faostat/en/#data/QCL)，与图像独立；此图不能证明某地某年的作物产量。
- SHA-256：`082495d2d32af8717666d8535ca1d73642e4e7849ca86e8a01787109d226efa5`
