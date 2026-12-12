# 听雷 · 涿郡第一章观片记录

[18.75 秒高清片头](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-2e6f6ed9.mp4) · [35 秒游戏开场](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-2e6f6ed9-entry.mp4) · [从点将到战报](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-2e6f6ed9-chapter.mp4) · [网页试玩](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-2e6f6ed9/)

在首页点「观看序幕」，完整看完回到大厅。选「开始征战」可在同一镜头中直接接手。前者保留已有进度。预览目录按版本隔开，避开旧离线缓存。

![三段画面与首章实录](screening.jpg)

## 这一次从孩子的听觉开始

他记得父亲说雷响就会下雨。先听见一粒粟落在碗里，随后一声鼓打破期待。鼓、黄巾、人潮和招募榜串起乱起与应召。第二次见到孩子时，他在父亲背上向后看，观众顺着他的视线第一次看清逆行的三个人。最后一句说完，金字才出来。旁白是重新设计的合成男声，同一次表演保留了说话速度和换气。[分镜](../../prologue/storyboard.md) · [声音制作](../../../../art/sound/README.md)

[高清放映件](overture.mp4) 用独立高清图集和 48 kHz 母带，逐格导出 1,125 帧。游戏在画布上运行同一套演出，包内不加载视频。[开场录像](opening.mp4) 是游戏实际播放的声画。标题和战场交接分开看，可比较母带、游戏压缩版与画布实录。

| 观片位置 | 实际检查 | 仍需注意 |
|---|---|---|
| 0–4.5 秒 | 片头低声近讲，谷粒的轻响在“雨”之前。孩子看向碗底 | 手机小音量下确认第一句尾音 |
| 4.5–11 秒 | 战鼓先响，张角凝视人群。黄巾军涌向县城，刘备面向榜文。应募留给画面讲 | 鼓声后的人声起句是否过近 |
| 11–18.75 秒 | 父子向左，孩子回首，三幅近景依次显色，三骑向右。金字落在乐句收束处 | 屏幕上方的名称和字幕间距 |
| 18.75–32.75 秒 | 张角领诵、众人应和。两军服色分开，乡人喊话走过镜头，刘备分兵后交棒 | 真实手机外放时的合唱与对白清晰度 |
| 玩家接手后 | 第一组骑步战、程远志退营、邓茂拦路、隐藏战、救人与战报都有记录 | 续战处乐句切断、连打音色重复，需另听 |

[关羽](opening.mp4) · [张飞](zhang-entry.mp4) · [双人](duo-entry.mp4) · [三种答令](orders.jpg) · [同尺出阵](riders.jpg) · [小屏取景](mobile-zones.jpg) · [战报](chapter-result.jpg)

## 实玩与复核

[全程](chapter.mp4) 使用离线包，触控入场、选人和续战，战斗按键由 tests/pilot.js 按实时节奏输入。没有改敌人血量、战局或镜头时钟。画布录屏不含叠在外层的 HTML 触控按钮。录像首尾各加点将与战报实拍静帧。下表用[关羽局](guan-play.json)开场的经过时间，观看全程录像约加 1.5 秒。

| 到达 | 地点 | 行动结果 |
|---|---|---|
| 32.98 秒 | 乡亭 | 关羽接手，36.96 秒程远志拨马还营 |
| 39.19 秒 | 粮场 | 清开路口 |
| 46.63 秒 | 田陌 | 邓茂拦路，54.33 秒败阵 |
| 56.77 秒 | 土桥 | 继续向营地推进 |
| 64.12 秒 | 烽堠 | 转入阵前叫战 |
| 72.57 秒 | 围栅 | 无阵亡击败程远志。82.90 秒张角出场，92.89 秒天公显圣，109.39 秒万雷归地 |
| 118.07 秒 | 村口 | 隐藏战中阵亡三次后获胜，救伤员、会合，125.10 秒见战报 |

[关羽记录](guan-play.json) · [张飞记录](zhang-play.json) · [双人记录](duo-play.json) · [实测响度](levels.json) · [双人触控画面](web-battle.jpg) · [公网核对](web-check.json) · [放映文件校验](web-films.json)

首版评审包 `2e6f6ed9`，118 项，20,655,762 字节，解压 20,965,768 字节。三次 Chrome 录制的帧间隔第 95 百分位分别为 18.5、18.7、18.4 毫秒。iPhone 17 模拟器可走完十七回，首战五秒采样为每秒 34.2 次绘制、57.6 次逻辑更新。模拟器与输入脚本无法代替真机或独立玩家。尚未获得最终听审、独立体验或正式发行确认。

## 复验

```sh
node tests/record-chapter.cjs guan /tmp/zhuo-takes
node tests/record-chapter.cjs zhang /tmp/zhuo-takes
node tests/record-chapter.cjs duo /tmp/zhuo-takes
python3 tools/ink_review.py /tmp/zhuo-takes /tmp/zhuo-review --ffmpeg ffmpeg
node tests/published-screening.cjs https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-2e6f6ed9/ /tmp/zhuo-web
```

Music: Imperial China Cinematic by Shane Ivers - [Silverman Sound](https://www.silvermansound.com)

[原曲](https://www.silvermansound.com/free-music/imperial-china-cinematic) © 2016 Shane Ivers，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 节选、重新剪辑，与对白和拟音混合。
