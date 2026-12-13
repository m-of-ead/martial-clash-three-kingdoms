# 斗武：三国 · Martial Clash: Three Kingdoms

脊令 JILING · 游艺新生

在横向展开的三国战场里，玩家可以并骑迎敌、落马步战，可随家眷过五关，在长坂接应阿斗。我们把汉末人物、地方生活和章回故事写进战斗规则，通过当代绘画、声音与玩家协作演绎这段历史。首轮集中打磨中平元年的「涿郡破黄巾」，战役可一路玩到定军山。

[本机试玩包](dist/3K-Warriors.zip) · [原十一回逐项核对](docs/campaign-audit.md) · [十七回战役与敌将](docs/annals.md) · [历史参考](references/historical-reference/README.md) · [战役实测](docs/qa/annals.json) · [关羽马上下斩慢放](docs/qa/guan-stroke.gif)

## 第一章 · 听雷

[网页试玩](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-ab3a709f/) · [手机片头](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-ab3a709f-phone.mp4) · [高清片头](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-ab3a709f.mp4) · [从片头到实战](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-ab3a709f-entry.mp4) · [第一章完整实录](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-ab3a709f-chapter.mp4) · [观片与复验](docs/narrative/reviews/2026-12-13/README.md)

首页「观看序幕」可单独看完片头与三骑出阵，保留当前存档。「开始征战」从点将进入战斗。有进度的玩家可用「第一回点将」入口。

Music: Imperial China Cinematic by Shane Ivers - [Silverman Sound](https://www.silvermansound.com)

[原曲](https://www.silvermansound.com/free-music/imperial-china-cinematic) © 2016 Shane Ivers，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 节选、重新剪辑，与对白和拟音混合。

[马蹄录音合辑](https://opengameart.org/content/horse-gallop-on-different-surfaces)由 congusbongus 整理，选用 D4XX 和 StephenSaldanha 的片段。[雷暴录音](https://opengameart.org/content/thunder-lightning-ambience-field-recording)由 Gregor Quendel 录制。合辑及雷暴录音按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 节选、滤波及混音。衣料和脚步来自 Iochi Glaucus 和 HaelDB。[声音来源与剪辑记录](art/sound/README.md)

## 出阵

解压后打开根目录的 `index.html`，或在解包目录执行 `python3 -m http.server 8000 --bind 127.0.0.1` 后访问本机 8000 端口。首次在 localhost 或 HTTPS 完成缓存后可离线重开。章节进度保存在当前浏览器。

- 关羽擅长横扫，张飞擅长重击与擒投。在点将页可加入第二位玩家，选择不同武将协力作战。赵云、黄忠、马超、魏延随战役或支线加入。
- 键盘 WASD 移动，J 攻击，K 跳跃，I 名技，L 突围，Esc 暂停。2P 用方向键、逗号、句号、右 Shift 和斜杠。触屏有摇杆与动作键，推荐横屏。
- 敌兵近身时可下斩。伤至七成落马，四分之一失械，专兵落地后三十秒内可捡回。涿郡开战前九名乡民自行撤离，可跳过。全队无阵亡击败程远志后迎战张角。
- 图鉴内「马上下击 · 整身慢放」支持换将、暂停和单步。入口参数 `?stroke=guan` 直接看关羽。「战地手记」标明史书、文学及本作创作的依据。

## 参与

首章进入内部试玩，免费开放协作是发行方向。现有代码许可、既有美术声明、新资产审核和品牌使用分项管理。项目欢迎可复现的体验记录、带出处的史料勘误和动作改进。[创作依据](docs/edition.md) · [试玩记录方法](docs/playtesting.md) · [贡献方法](CONTRIBUTING.md) · [治理与分发](GOVERNANCE.md) · [本轮验收](docs/qa/README.md)

## 长期开发目标与叙事导演

[Development Objective](DEVELOPMENT-OBJECTIVE.md) · [Game Narrative Director](docs/narrative/README.md) · [第一章 V3 导演脚本](docs/narrative/chapter-01-yellow-turban.md) · [阶段实施计划及验收](docs/narrative/execution-plan.md) · [实际进度台账](docs/narrative/status.md)。第一章候选包已接入有声历史序幕与实时开战、战后演出。[实玩录像与人物对照](docs/narrative/chapter-01-production.md)。
