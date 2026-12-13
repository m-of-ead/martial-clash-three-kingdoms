# 斗武：三国开发交接

## 长期开发目标（进入开发前必读）

先读 [Development Objective](DEVELOPMENT-OBJECTIVE.md) 与 [叙事导演工作区](docs/narrative/README.md)，从 [进度台账](docs/narrative/status.md) 识别实际未完成事项。第一章黄巾初战的 [V3 导演脚本](docs/narrative/chapter-01-yellow-turban.md) 是当前优先叙事质量样板：[Phase 01–08](docs/narrative/execution-plan.md) 依次实施与验收，阶段内持续推进且保留真实证据。正式战斗关卡必须关联六将经历并有具名敌将；历史与文学分开。不可仅交文档或占位演出即判完成；不可覆盖并行开发。原有可玩基线、历史考据及 A–F 验收继续适用。

脊令 JILING · 游艺新生。指定仓库 m-of-ead/martial-clash-three-kingdoms（原 3K_Warriors）。现行章节按 [十七回战役矩阵](docs/annals.md) 验收。按[首章设计](docs/edition.md)、[十一章战役](docs/chronicle.md)和[质量证据](docs/qa/README.md)维护游戏。以免费、离线、双人共玩的涿郡一章作为首轮试玩对象。保留 chronicle.v1、chronicle-entry.v1 和早期 journey、save 存档兼容。

- 每次换图均须同屏对照将领、兵卒、乡民和建筑。以脸心至足底校验人体，同一角色按整套动作定倍率。骑乘检查腰、鞍、近腿、双手、道具接点和左右朝向。乡民须看完整步态，手车须看握点、轮轴、触地与离场。确认最后一位乡民退出再交战。用 tests/annal-visual.cjs 录取打包画面。
- 战斗按每秒六十步推进。人物身形按同组原画统一倍率，骑手整身锚定鞍位。变更素材先复核标点和透明边界，再看游戏内慢放与实速命中。先读[名册](docs/roles/README.md)和[美术尺度](docs/modern-art-direction.md)。
- 执行 `node --test tests/*.test.js` 和 `python3 tools/build.py`。图集有变化时执行相应打包脚本，整身前击用 `python3 tools/stroke_art.py` 和 `python3 tools/waist_audit.py`，需 Pillow 与 NumPy。Playwright 和本机 Chrome 用 `node tests/rider-continuity.cjs` 及 `SKIP_VIDEO=1 node tests/browser.cjs`，macOS 可运行 `bash tests/ios/run.sh`。核对报告与 dist/inventory.json 摘要。
- 研究资料存私有目录，外部素材及引用按[治理说明](GOVERNANCE.md)登记。校验候选包用 `python3 tools/release_audit.py --check`。通过检查后继续进行真人、真机及权利评审。发布须经脊令确认。
## 历史参考库（角色设计前必读）
[汉末三国历史与角色设计参考库](references/historical-reference/README.md) 提供独立人物卡、装备、服装甲胄、兵器、马匹马具、史料分级及原创招式建议。先读对应人物卡与来源，再对照现行角色标定。研究提案不得自行替代已实现玩法；史实、文学、原创与未知分开；图片授权不明仅链接。

## 历史年表、地图与关卡叙事
新增关卡前先读 [刘备集团成长叙事](references/historical-reference/world/campaign.md)、[全史年表](references/historical-reference/world/timeline.md) 与 [地点库](references/historical-reference/world/places.md)。史实和文学分层；现有11章保留，M节点为提案，角色出场、地名、时代装备按年表核验。

## 图像参考库（角色、兵器、甲胄、马匹、场景设计前必读）
[Historical Visual Atlas](references/historical-reference/visual-atlas/README.md) 有实际原始图像的可浏览链接、VR ID、图权与适用角色/镜头；[首章图像矩阵](references/historical-reference/visual-atlas/chapter-01.md) 指定每段导演参考。优先执行 `python3 references/historical-reference/visual-atlas/materialize.py` 并 `--verify`，将合法可复制的实图、manifest、LOCAL-GALLERY 提交；若网络失败明确标记，不以链接索引冒充已下载图片。只用已确认授权图片，未知许可仅链接，CC BY-SA 单独保留署名/许可；D 类后世形象不可作汉末实证。正式艺术设计须登记所用 VR ID 和具体观察，不直接照搬图片进游戏。

## 六将角色母版

动态漫画、剧情演出、关卡插画及游戏动作生成共用 [六将角色母版](docs/roles/casting/README.md)。按 [索引](docs/roles/casting/index.json) 调用实际面部、衣甲兵器和对应姿态原画，遵守 [一致性协议](docs/roles/casting/CONSISTENCY-PROTOCOL.md)。五向、骑乘及动作需与现行游戏截样同屏校阅。
