# 听雷 · 涿郡第一章观片记录

[手机片头](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-ab3a709f-phone.mp4) · [18.75 秒高清片头](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-ab3a709f.mp4) · [35 秒游戏开场](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-ab3a709f-entry.mp4) · [从点将到战报](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-ab3a709f-chapter.mp4) · [网页试玩](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-ab3a709f/)

在首页点「观看序幕」，完整看完回到大厅。选「开始征战」可在同一镜头中直接接手。前者保留已有进度。预览目录按版本隔开，避开旧离线缓存。

![三段画面与首章实录](screening.jpg)

同一场戏的两次剪辑可直接比较。[上次男声与配乐](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-2e6f6ed9.mp4) · [本次《听雷》](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-ab3a709f.mp4) · [上次全套实拍记录](https://github.com/m-of-ead/martial-clash-three-kingdoms/tree/a01dd1a64dfa460976ba4c67f32af63dcf5d67c1/docs/narrative/reviews/2026-12-13)

## 这一次从孩子的听觉开始

他记得父亲说雷响就会下雨。先听见一粒粟落在碗里，随后一声鼓打破期待。鼓、黄巾、人潮和招募榜串起乱起与应召。第二次见到孩子时，他在父亲背上向后看，观众顺着他的视线第一次看清逆行的三个人。最后一句说完，金字才出来。旁白是重新设计的合成男声，同一次表演保留了说话速度和换气。[分镜](../../prologue/storyboard.md) · [声音制作](../../../../art/sound/README.md)

[高清放映件](overture.mp4) 用独立高清图集和 48 kHz 母带，逐格导出 1,125 帧。[手机件](phone.mp4) 把画幅缩至 1,024 × 512，保留 60 帧和同一条 224 kbps 立体声 AAC，体积由 31.31 MB 减至 6.75 MB。游戏在画布上运行同一套演出，包内不加载视频。[开场录像](opening.mp4) 是游戏实际播放的声画。标题和战场交接分开看，可比较母带、游戏压缩版与画布实录。

| 观片位置 | 实际检查 | 仍需注意 |
|---|---|---|
| 0–4.5 秒 | 片头低声近讲，谷粒的轻响在“雨”之前。孩子看向碗底 | 手机小音量下确认第一句尾音 |
| 4.5–11 秒 | 战鼓先响，张角凝视人群。黄巾军涌向县城，刘备面向榜文。应募留给画面讲 | 人群呼喊在小音量下是否干扰“战鼓”二字 |
| 11–18.75 秒 | 父子向左，孩子回首，三幅近景依次显色，三骑向右。金字落在乐句收束处 | 屏幕上方的名称和字幕间距 |
| 18.75–32.75 秒 | 张角领诵、众人应和。两军服色分开，乡人喊话走过镜头，刘备分兵后交棒 | 真实手机外放时的合唱与对白清晰度 |
| 玩家接手后 | 第一组骑步战、程远志退营、邓茂拦路、隐藏战、救人与战报都有记录 | 第三阶段只听到一次誓词，倒下和续战不重复这句。山外低雷在最后落地时变为近雷。继续听查长时间连击的疲劳感 |

[关羽](opening.mp4) · [张飞](zhang-entry.mp4) · [双人](duo-entry.mp4) · [三种答令](orders.jpg) · [同尺出阵](riders.jpg) · [小屏取景](mobile-zones.jpg) · [战报](chapter-result.jpg)

## 实玩与复核

[全程](chapter.mp4) 使用离线包，触控入场、选人和续战，战斗按键由 tests/pilot.js 按实时节奏输入。没有改敌人血量、战局或镜头时钟。画布录屏不含叠在外层的 HTML 触控按钮。录像首尾各加点将与战报实拍静帧。下表用[关羽局](guan-play.json)开场的经过时间，观看全程录像约加 1.5 秒。

| 到达 | 地点 | 行动结果 |
|---|---|---|
| 32.76 秒 | 乡亭 | 关羽接手，36.74 秒程远志拨马还营 |
| 38.98 秒 | 粮场 | 清开路口 |
| 46.41 秒 | 田陌 | 邓茂拦路，54.11 秒败阵 |
| 56.56 秒 | 土桥 | 护住过桥退路 |
| 63.91 秒 | 烽堠 | 68.84 秒程远志阵前叫战 |
| 72.36 秒 | 围栅 | 无阵亡击败程远志。82.68 秒张角出场，92.68 秒天公显圣，109.19 秒万雷归地 |
| 117.82 秒 | 村口 | 隐藏战中阵亡三次后获胜，救伤员、会合，124.84 秒见战报 |

[关羽记录](guan-play.json) · [张飞记录](zhang-play.json) · [双人记录](duo-play.json) · [实测响度](levels.json) · [双人触控画面](web-battle.jpg) · [公网核对](web-check.json) · [放映文件校验](web-films.json)

本次评审包 `ab3a709f`，119 项，20,705,336 字节，解压 20,963,280 字节。三次 Chrome 录制的帧间隔第 95 百分位依次为 18.2、18.3、33.4 毫秒。双人录制有轻微掉帧。手机端的预期流畅度仍需真机实测。

iPhone 17 模拟器在静音条件下采到完整九段，共 33.154 秒。其后首战五秒采样为每秒 40.0 次绘制、60.2 次逻辑更新。另一次跳过片头的独立运行是 57.6、59.8。此前同类复测的快慢顺序相反，无法将差距归因于跳过片头。[完整](../../../qa/ios.json) · [跳过](../../../qa/ios-skip.json)。这两次均自动跑完十七回，首战取样后加速验证进度。实机视频来自 Chrome。

把实录折成单声道，衰减 230 Hz 以下和 7.5 kHz 以上，再听了父亲的尾音、八人应答和三骑出阵。人声可辨，低雷的存在感随低频变少。小扬声器的真实动态范围、真人对表演的判断及独立发行评审仍然开放。

## 复验

从同一局录屏重新导出 21 项，20 项与存档逐字节一致。手机片头两次按码率上限重压，画面 SSIM 为 0.97765，音轨、帧数和时长一致。复验网页用已发布的成片校验值。手机和高清片头的 AAC 码流 SHA-256 均为 `ef015b3695841f429971412cb27fb0be45764d19a744717c151c355d3d7addc4`。

```sh
node tests/record-chapter.cjs guan /tmp/zhuo-takes
node tests/record-chapter.cjs zhang /tmp/zhuo-takes
node tests/record-chapter.cjs duo /tmp/zhuo-takes
# 先按 art/sound/README.md 制作高清放映件
python3 tools/ink_review.py /tmp/zhuo-takes /tmp/zhuo-review --ffmpeg ffmpeg --master /tmp/zhuo-audio/overture.mp4
node tests/published-screening.cjs https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-ab3a709f/ /tmp/zhuo-web
# 下面使用仓库留存的四份成片和本版网页核验记录
node tests/published-films.cjs docs/narrative/reviews/2026-12-13
```

Music: Imperial China Cinematic by Shane Ivers - [Silverman Sound](https://www.silvermansound.com)

[原曲](https://www.silvermansound.com/free-music/imperial-china-cinematic) © 2016 Shane Ivers，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 节选、重新剪辑，与对白和拟音混合。

[马蹄录音合辑](https://opengameart.org/content/horse-gallop-on-different-surfaces)由 congusbongus 整理，选用 D4XX 和 StephenSaldanha 的片段。[雷暴录音](https://opengameart.org/content/thunder-lightning-ambience-field-recording)由 Gregor Quendel 录制。合辑及雷暴录音按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 节选、滤波及混音。衣料和脚步来自 Iochi Glaucus 和 HaelDB。[声音来源与剪辑记录](../../../../art/sound/README.md)
