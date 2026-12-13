# Narrative Development Status · 进度与证据台账

更新于 2026-12-13。**第一章《听雷》已更新双人增援与脚步声，独立评审待进行。** [手机片头](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-153929e1-phone.mp4) · [在线试玩](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-153929e1/) · [本轮录像、实测结果及下一步](reviews/2026-12-13/README.md)
上级：[长期目标](../../DEVELOPMENT-OBJECTIVE.md)；[首章导演脚本](chapter-01-yellow-turban.md)；[阶段计划](execution-plan.md)。

现有可玩十一章为保留基线，读取 [chronicle.md](../chronicle.md) 与当前分支实际实现。建档时 main 已确认在 2fa75eaf7b845d80364f46c6e0afb811c13091be；历史研究分支基于 09f2503330a549e282e3a326398f49dc3c1d4f32 的资料库。这里的SHA是读取的历史基线，不代表最新开发提交或本次叙事实现。

| 阶段 | 当前真实状态 | 下一项证据 |
|---|---|---|
| 01 Audit | 可玩基线复核 | 当前开发版有十七回，兼容旧存档；历史十一回记录保留 |
| 02 Director | 已接入实战 | 同一时钟管理镜头、跳过、对话和控制交接 |
| 03 Assets | 首章新增十二幅图层与原画，沿用实战母版 | [六人面貌](evidence/faces.jpg)及[图像来源和修订](chapter-01-production.md) |
| 04 Opening | 幸存者回忆，18.75 秒片头接 14 秒演出 | [关羽](reviews/2026-12-13/opening.mp4)、[张飞](reviews/2026-12-13/zhang-entry.mp4)、[双人](reviews/2026-12-13/duo-entry.mp4) |
| 05 Integration | 六段可玩，已录到隐藏战和战后 | [全程](reviews/2026-12-13/chapter.mp4)及[战报](reviews/2026-12-13/chapter-result.jpg) |
| 06 Refinement | 重演旁白，调整应答和张角的声场，校正守将取景与骑队交接，复查双人增援 | [粮场前后对照](reviews/2026-12-13/coop/README.md)、[三组出阵](reviews/2026-12-13/riders.jpg)、[小屏检查](reviews/2026-12-13/mobile-zones.jpg) |
| 07 Acceptance | 进行中 | Chrome、iPhone 模拟器已验证；独立玩家、真机、蓝牙手柄及权利评审待补 |
| 08 Expansion | 未到门槛 | 第一章独立验收后继续正式关卡矩阵 |

### 当前下一步

以相同候选包在真实手机扬声器上评听旁白、用正常游玩距离辨认骑将及双方士卒，并请独立玩家复述募兵、救民、迎战与战后的因果。记录可以复现的时间点和设备，再修订遮挡、表演与声画节奏。[制作与实玩记录](chapter-01-production.md)

### 每次开发记录（追加，不覆盖旧证据）
| 日期/执行者 | 阶段 | 状态 | 分支/SHA | 可玩产物/摘要 | 实际验证及链接 | 缺陷/限制 | 下一步 |
|---|---|---|---|---|---|---|---|

状态词：未开始、进行中、部分完成、可玩待验、已验收、阻塞。证据必须来自实际文件/提交/运行，不使用猜测链接。相关外部素材权利未确认时仅登记来源。明确真实设备与模拟器差异。独立评审未完成不得勾选。

### 视觉图像研究补充（2026-12-07）
已在研究分支登记19条来源与图权确认的直链图像及17条待核来源，建立视觉图册、首章镜头映射、图权清单及下载/解码校验脚本。[Visual Atlas](../../references/historical-reference/visual-atlas/README.md)。**图片二进制尚未入库**：当前运行环境 DNS/下载受限；需在联网环境执行 materialize.py 与 --verify 后提交实际文件。Phase03仍待实施，不把图册索引当美术或离线素材验收。

2026-12-07 · 图谱本地化完成。原清单 19 项及新增东汉陶井均已逐件下载。20 张均通过 Pillow 解码、尺寸检查与 SHA-256 离线复验。已目视浏览整套图像；陶井与陶粮仓用于 P01 的村落轮廓。[校验清单](../../references/historical-reference/visual-atlas/manifest.json) · [图谱](../../references/historical-reference/visual-atlas/LOCAL-GALLERY.md)。

2026-12-07 · 首章开发候选包 c99afd6a6900。四镜连环画、九名乡民、三种点将、邓茂与程远志、战后收束接入游戏。373 项逻辑测试通过。Chrome 与 iPhone 模拟器十七回回归通过。真实键盘走位与整章实录见上表。

### 本轮线上试玩

[点将试玩](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/chapter-one/) · [GitHub 开发评审 #3](https://github.com/m-of-ead/martial-clash-three-kingdoms/pull/3) · [历史图谱 #2](https://github.com/m-of-ead/martial-clash-three-kingdoms/pull/2)。

远端代码版本 8a7e85d 与本地实玩源码树一致。GitHub Pages 部署 de5aab3 的独立目录含 128 个文件，全部对应实测 ZIP。联网 Chrome 从点将进入首幅序幕，跳过后关羽可向前移动。126 个预缓存文件的 SHA-256 在浏览器中核对一致，另外直接读取了 LICENSE.txt 与 sw.js 核对摘要。逐个命令行下载部分大图时遇到超时，网络条件不同时首访等待仍需在真机验证。


### 当前导演修订候选包 fccebfbf187b

本轮录取关羽全章约 126 秒、张飞开场及双人开场各约 31 秒，均有声轨，运行中未记录脚本异常。首章已重做音乐及旁白、营帐信众、两军衣装、刘备骑乘与下马、村口战后构图。已在 Chrome 和 iPhone 模拟器走过十七回。374 项逻辑检查通过。首次游玩的阵营辨识及真机扬声器评听待独立验收。

[导演复看及实测响度](chapter-01-production.md) · [前后对照](evidence/direction-review.jpg) · [可玩包及 SHA-256](../../dist/inventory.json) · [开场有声短片](evidence/opening-zhang.mp4) · [关羽全章](evidence/chapter-01.mp4)

公开试玩已部署为 f4c47ae，源代码及实录提交为 e0f2f60。重新打开线上游戏，从点将进入“汉末，井绳垂到底”，交还控制后可走位。浏览器读取的 128 个文件与已实玩的 ZIP 逐项 SHA-256 一致。两段直播放映文件均返回 MP4 文件头。[线上试玩](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/chapter-one/) · [31 秒有声开场](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/chapter-one-review.mp4) · [关羽全章录像](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/chapter-one-film.mp4)

### 甲子片头 · 五镜重制

第一章前 18 秒已替换为五幅原创原画与新编管弦主题。讲席张角沿用营帐定妆，军中执旗、击鼓由信众承担。已从打包版点将并游玩到战报。导演候选待独立艺术评审、原声表演与真机外放评听。[实录与原声](prologue/mix.md) · [讲席及队伍细部](prologue/command-detail.jpg)

美术已按现行游戏原画建立[六将统一母版](../roles/casting/README.md)。关张先行复核，随后补全四将。六张五视图均带统一厘米尺。黄忠的静止背具及骑姿已重绘。第一章征募镜的右手经原尺寸与[双人游戏实录](prologue/prologue.mp4)复核。

### 光和七年 · 男声与连续配乐剪辑

已从同一候选包 3be4fc8a834d 录取新片头和进入军帐的声音。影片 20.25 秒进入实时演出，录取单人通关和双人正式交还控制，十七章离线浏览器回归通过。募兵镜修正送行母子腿脚及地面投影。评审重点转到真人手机外放和没有读过脚本的观众能否理解三骑出征的缘由。[实录、配乐与声画复核](prologue/mix.md) · [通关记录](prologue/guan-play.json)

### 2026-12-11 · 第十二回「进兵西川」补招魏延

点将、图鉴和战役地图现可查到西川援粮。尚未招募时默认接应，可取消；漏招的战报可直接重返本回。第四阵粮关可见魏延与粮车，截粮先锋败退后，车夫推车通过。击败张任后写入招募结果。已入队的角色在故事中重访尚未登场的回目时显示相应原因。

以十一回通关、7200 分、未招魏延的旧档，在横屏 Chrome（844 × 390）从地图重新点将，以黄忠从葭萌打到涪水，看到招募战报。刷新后魏延可在自由挑战出征，二号玩家不能重选同将，积分仍为 7200。另从新档跑完十七回，覆盖取消援粮、从图鉴重返西川和重新招募。[粮队过关](../qa/weiyan-grain-pass.jpg) · [招募战报](../qa/weiyan-recruited.jpg) · [离线实测](../qa/browser.json) · [可玩包](../../dist/inventory.json)

### 2026-12-13 · 听雷，重新录音与实演

用孩子长大后的回忆串起等雨、战鼓、张榜和三骑。已淘汰两份试音，改用一条连续合成男声和署名管弦曲。历经 18.75 秒序幕和 14 秒实时出阵，按玩家名单分四种答令。网页独立目录 `ink-2e6f6ed9` 已核对 118 项文件。预览提交 `3a2ca2c`。[上一版录像、测试限制与复验说明](https://github.com/m-of-ead/martial-clash-three-kingdoms/blob/a01dd1a64dfa460976ba4c67f32af63dcf5d67c1/docs/narrative/reviews/2026-12-13/README.md) · [分镜](prologue/storyboard.md) · [原声](prologue/mix.md)。仍需检视阵亡时的乐句、连打听感、关卡头像取景和真机流畅度。保留独立听审门槛。

### 2026-12-13 · 第二次混音与可玩检查

本节的[原始记录](https://github.com/m-of-ead/martial-clash-three-kingdoms/tree/b0dc4540316f2ebd9d5abfa26a5d434d2bbe6b88/docs/narrative/reviews/2026-12-13)对应包 ab3a709f。

[声音记录](../../art/sound/README.md) · [同镜头前后比较](https://github.com/m-of-ead/martial-clash-three-kingdoms/blob/b0dc4540316f2ebd9d5abfa26a5d434d2bbe6b88/docs/narrative/reviews/2026-12-13/README.md) · [离线包](https://github.com/m-of-ead/martial-clash-three-kingdoms/blob/b0dc4540316f2ebd9d5abfa26a5d434d2bbe6b88/dist/3K-Warriors.zip) · [试玩部署](https://github.com/m-of-ead/martial-clash-three-kingdoms/commit/52c0c71c4ca7840b2f22c97a2ea4b860995e7017) · [手机版部署](https://github.com/m-of-ead/martial-clash-three-kingdoms/commit/65fb4d09f73a734bbfa6abcb6e33c03787bcd7c9)

| 阶段 | 变更和实测 | 仍需确认 |
|---|---|---|
| 04–06 | 旁白用 kindling 的一次演绎。八声应和。父子向左逃、三骑向右入画时声音跟随。第三阶段只回听一次誓词。落地雷与远雷分开。[录制记录](https://github.com/m-of-ead/martial-clash-three-kingdoms/blob/b0dc4540316f2ebd9d5abfa26a5d434d2bbe6b88/docs/narrative/reviews/2026-12-13/guan-play.json) | 小音量下的吐字和前两句停连 |
| 05–06 | 第一章六段实速打到战报，先后遇邓茂、程远志、张角。三种选将都听到不同答令，阵亡时乐队留短尾。十七位守将复核眼线位置 | 连续游玩后的重复听感、双人掉帧和真机发热 |
| 07 | 评审分支 `review/chapter-one-motion-comic`，包 `ab3a709f`。[119 个文件](https://github.com/m-of-ead/martial-clash-three-kingdoms/blob/b0dc4540316f2ebd9d5abfa26a5d434d2bbe6b88/docs/narrative/reviews/2026-12-13/web-check.json)与离线包一致。[四段视频](https://github.com/m-of-ead/martial-clash-three-kingdoms/blob/b0dc4540316f2ebd9d5abfa26a5d434d2bbe6b88/docs/narrative/reviews/2026-12-13/web-films.json)从公网逐个校验并试播。Chrome 断网重载进入双人战，iOS 模拟器观察完整播放和跳过两条路径 | 真人、真机、手柄及权利仍待独立验收。未进入阶段 08 |

### 2026-12-13 · 两骑入粮场

[可玩目录](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-153929e1/) · [预览提交](https://github.com/m-of-ead/martial-clash-three-kingdoms/commit/b7bc9aa850af9664a71e05f517821bb0a8c93881) · [实录与响度](reviews/2026-12-13/README.md) · [小屏对照](reviews/2026-12-13/coop/README.md)

- 片头沿用第二次混音与原画。单人和双人的脚步与落蹄按实际行进距离触发。到达路障或两人拉到最远后持续按方向键，马步与蹄声一起停。
- 在粮场加入关羽，复现两骑重叠。增援、单人复活与共同续战均改为错位落地。两人推进时，新版保留中途换位，靠近封锁线才收步。上排的玩家标记移到脚下，双方状态栏并列。
- 包 `153929e1` 通过 405 项检查。Chrome 以触控和按键走过粮场，另录全章到战报。iPhone 17 模拟器分别完成跳过与完整播放，十七回可走通。[119 个网页文件](reviews/2026-12-13/web-check.json)和[四段成片](reviews/2026-12-13/web-films.json)已从公网核对。
- 仍需独立玩家听评、真机外放和实体手柄复核。近景交错、最上排立马与双人帧间隔列入下一次观察。
