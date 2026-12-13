# 来源与分发边界

运行时使用浏览器标准 API 和设备字体。第一章包含有署名的许可音乐、实地录音、合成中文人声、自制音效和插画。游戏无第三方运行代码、字库或在线配音依赖。图像参考、原画母版和用途见[制作记录](../art/prompts.json)，分项权利见[资产声明](../ASSETS.txt)和[版本政策](../GOVERNANCE.md)。

Music: Imperial China Cinematic by Shane Ivers - [Silverman Sound](https://www.silvermansound.com)

[原曲](https://www.silvermansound.com/free-music/imperial-china-cinematic) © 2016 Shane Ivers，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 节选、重新剪辑，与对白和拟音混合。

[马蹄录音合辑](https://opengameart.org/content/horse-gallop-on-different-surfaces)由 congusbongus 整理，选用 D4XX 和 StephenSaldanha 的片段。[雷暴录音](https://opengameart.org/content/thunder-lightning-ambience-field-recording)由 Gregor Quendel 录制。合辑及雷暴录音按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 节选、滤波及混音。衣料和脚步来自 Iochi Glaucus 和 HaelDB。

[录音单和剪辑步骤](../art/sound/README.md) 列出工具、母带校验值、导出方式及分支顺序。

| 外部工具 | 用途 | 授权与边界 |
|---|---|---|
| [REA](https://github.com/morluto/rea) 7.0.0 | CLI 和 MCP 研究 | MIT，隔离安装，不打包 |
| [MAME](https://github.com/mamedev/mame/tree/mame0280) 0.280 | 核对驱动与时序 | 相关驱动按文件标注 BSD-3-Clause，仅引用 |
| [Playwright](https://github.com/microsoft/playwright) 1.62.1 | Chromium 测试与录像 | Apache-2.0，仅研发，浏览器与 ffmpeg 不分发 |
| [Pillow](https://github.com/python-pillow/Pillow) | 图集与研究裁切 | HPND 系列许可，工具不分发 |
| [NumPy](https://github.com/numpy/numpy) | 图像测量 | BSD-3-Clause，工具不分发 |
| [Qwen3-TTS VoiceDesign](https://huggingface.co/mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit) | 生成虚构人物中文对白 | 该权重标注 Apache-2.0，未分发模型 |
| [SciPy](https://scipy.org/)、[SoundFile](https://python-soundfile.readthedocs.io/) | 分轨与声音合成 | 制作工具，游戏包不含依赖 |
| [Sharp](https://sharp.pixelplumbing.com/)、[FFmpeg](https://ffmpeg.org/) | 组图、编码、实录及响度检测 | 按本机安装版本运行，工具不随包提供 |
| Xcode、iOS Simulator、WebKit | WKWebView 离线兼容性测试 | 由本机 SDK 提供，测试程序不随游戏包分发 |

外部馆藏及文献保留来源链接与各自权利说明。生成资产的独占权与可版权性不作保证。发行前需复核名称、图形相似性及相关权利。
