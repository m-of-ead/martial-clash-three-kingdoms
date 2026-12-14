# 《斗武：三国》历史与角色设计参考库 v1
Martial Clash: Three Kingdoms / 脊令 JILING「游艺新生」研究资料。仓库现有 README 使用旧名「烽火三国 · 3K Warriors」；本次仅建研究库，不替项目方改名或改包。
核心时间184–219（现有十一章），扩展至280；汉代前史与西晋早期比较需明示。研究供角色、美术、动画和玩法设计 Agent 使用，史实优先，允许有标记的文学与原创例外。
 
| 库 | 入口 | 内容 |
|---|---|---|
| 人物 | [人物卡](characters/README.md) / [结构化索引](characters/index.json) | 63张独立卡，含六将、各阵营及现有具名敌将；传记、证据、传奇、武器、装备、马匹、招式与设计要求 |
| 服装甲胄 | [组件库](clothing-armor/README.md) | 服装、甲胄、纹样、材料、图文与设计层次 |
| 兵器 | [组件库](weapons/README.md) | 汉末兵器、具名武器、文学例外、实物目录 |
| 马匹马具 | [组件库](horses/README.md) | 马体、名马、鞍具、无镫/单镫/双镫时间界限、骑乘动画 |
| 来源 | [登记表](SOURCE-REGISTRY.md) | 史籍、实物、图像原始入口、授权与复核状态 |
| 美术使用 | [规则](ART-DIRECTION-RULES.md) | 史实与创作分层、原创性、同尺、验收 |

证据标签 A 实物/同期图像、B 史籍、C 考古解释/复原、D 文学/后世图像、E 本作原创、U 未知。未逐字校勘的史籍摘要仍是待核研究线索；不得将卡片中的设计建议当历史事实。
 
## 与既有实现衔接
保留 [现有角色档案](../../docs/roles/profiles.md)、[敌将档案](../../docs/roles/chapter-commanders.md)、[十一章战役及六将专兵](../../docs/chronicle.md)、[美术规范](../../docs/modern-art-direction.md)、[现有长兵图谱](../weapons/ac-long-weapons/README.md)。新库提供证据、候选和原创设计要求；现行实现以这些文档及源代码为准。
 
## 待核与优先级
P0六将先完成原文逐条对读、图版与姿态模板；P1当前章回和旧路线敌将；P2扩展角色，不是承诺开发。每张卡可继续追加独立来源、引文、页码、博物馆藏品号、原图权利、批准后的具体技能。未覆盖《三国志》65卷全部人物；无授权的外部照片不入仓库。本轮不改运行代码、美术资产、游戏难度、名称或发行包。

## 历史世界观与关卡叙事（v1.2）
[历史世界观总入口](world/README.md) · [184–280年表](world/timeline.md) · [刘备集团成长叙事与关卡提案](world/campaign.md) · [地图集](world/maps/README.md) · [地名库](world/places.md)。刘备集团是主线；真实战役为历史锚点，经典文学为明确标注的可玩插章。当前11章与运行资产保持不变。

全史年表现有77条历史／文学事件、71个地点、35个候选叙事节点；人物索引新增 `world_event_ids` 和 `campaign_candidate_ids`，六名核心武将档案追加反向索引。地图采用公共领域 Natural Earth 现代物理底图，仅用于地理参照。

## Historical Visual Atlas · 实物与绘画图片库
[图册与原始图片](visual-atlas/README.md) · [机器可读索引](visual-atlas/index.json) · [第一章镜头参考](visual-atlas/chapter-01.md) · [待核图像](visual-atlas/pending.md) · [图权署名](visual-atlas/CREDITS.md)。20 条参考记录，共 32 张图片已通过离线解码与哈希校验。[汉代彩绘陶骑兵俑 13 图](visual-atlas/met-44410.md)。[本地图册](visual-atlas/LOCAL-GALLERY.md)。另有 17 条来源待核。
