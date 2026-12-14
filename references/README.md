# 《斗武：三国》 Reference Library / 统一参考资料库

**唯一资料入口：main 分支的 `references/`。** 2026-12-14 已将研究和审核分支的资料原样纳入主分支，历史证据、原创复原和角色设计候选分开管理。无需切换分支找图。

## 直接看图

| 图像资料 | 内容 |
|---|---|
| [**历史文物本地图册**](historical-reference/visual-atlas/LOCAL-GALLERY.md) | 32 张实际 JPG；含战马、服装、壁画、甲片、器物与建筑明器 |
| [**汉代彩绘陶骑兵俑 · 13 张馆藏图**](historical-reference/visual-atlas/met-44410.md) | 同一藏品各角度及分件，保留馆方编号 |
| [完整历史视觉图册](historical-reference/visual-atlas/README.md) | 全部主图记录、考古图版、原图链接及待下载状态 |
| [东汉、三国、晋代补充图录](historical-reference/visual-atlas/han-jin-supplement.md) | 34 条新记录：人物、服饰、建筑、壁画、书画和古籍插图 |
| [考古原始图版](historical-reference/visual-atlas/archaeology-v1.1.md) | 图像及实物定位；图权待核仅保留链接 |
| [场景、建筑与道具复原](historical-reference/scene-props/README.md) | 汉代陶楼、虎符等复原图及馆藏形制参考 |
| [六将 Casting 原始身份图库](../docs/roles/casting/README.md) | 41 个图像文件及一致性基准 |
| [六将五视图与后续设计候选](../docs/roles/casting/review-candidates/README.md) | 44 个图像文件：五视、表情、装备、骑姿和原画对照，独立审核 |

## 历史研究分类

| 分类 | 入口 |
|---|---|
| 完整历史资料 | [Historical Reference](historical-reference/README.md) |
| 63名人物历史研究 | [Characters](historical-reference/characters/README.md) |
| 服装与甲胄 | [Clothing & Armor](historical-reference/clothing-armor/README.md) |
| 兵器 | [Historical Weapons](historical-reference/weapons/README.md) · [既有长兵器参考](weapons/ac-long-weapons/README.md) |
| 马匹与马具 | [Horses](historical-reference/horses/README.md) |
| 地图、年表与世界观 | [World](historical-reference/world/README.md) |
| 来源及许可 | [Source Registry](historical-reference/SOURCE-REGISTRY.md) · [图像署名](historical-reference/visual-atlas/CREDITS.md) |
| Agent 数据 | [统一图像索引](historical-reference/visual-atlas/index.json) · [已归档图像清单](historical-reference/visual-atlas/manifest.json) |

## 维护规则

新增历史视觉资料写入 `historical-reference/visual-atlas/` 的相应索引，按藏品编号、图片 URL、来源及图像 ID 去重；新增独立角度记录为同件文物的视图。原创角色图在 `docs/roles/casting/` 维护，候选与正式基准区分。所有研究分支以 main 的这个入口为基准，合并前检查目录与已有 Git blob；禁止在不同分支维护平行长期 Reference 库。第三方图片许可独立；未取得授权的原图只链接，禁止自动进入发行资源。既有研究分支保留历史，不再作为日常入口。