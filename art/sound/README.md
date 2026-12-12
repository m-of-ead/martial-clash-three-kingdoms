# 涿郡破黄巾 · 声音素材和制作

[高清片头](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-2e6f6ed9.mp4) · [手机实录](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-2e6f6ed9-entry.mp4) · [镜头与声音时间表](../../docs/narrative/prologue/mix.md)

## 来源

Music: Imperial China Cinematic by Shane Ivers - [Silverman Sound](https://www.silvermansound.com)

[原曲](https://www.silvermansound.com/free-music/imperial-china-cinematic) © 2016 Shane Ivers，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 节选、重新剪辑，与对白和拟音混合。

署名随游戏内操作指南、ASSETS.txt、两份 AAC 及本轮放映文件保存。配乐不在旧版 CC0 声明范围内。未把未剪辑的原曲或第三方工具、模型放进仓库。复现时从上述作者页取得原版 MP3，SHA-256 为 `4a8bf29f72af49ad3e031f2c4f6c4bc05af2b2fadc2013dccb4dbaa4e800bc54`。

对白用 [Qwen3-TTS 1.7B VoiceDesign 的 8 位 MLX 权重](https://huggingface.co/mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit) 在本地生成。权重页面标注 Apache 2.0。按文字设计虚构人物声线，未使用真人样声或仿声。模型许可与游戏各项资产的发行评审分开。[录音单](performance.json) 保存文本、说戏方向、采样参数及种子。[17 条单声道干声](booth/) 为 24 kHz FLAC，合成器无需随包加载。人物语气和自然程度仍需听审。

| 录音 | 角色及剪辑决定 |
|---|---|
| [rumble](booth/rumble.flac) | 幸存的孩子成年后回忆。保留同一段完整讲述，鼓响和看榜两处让出时间。三个吸气声单独调低，保留原调、原语速 |
| sage2，echo，echo2，echo3 | 张角在帐前领诵，三个人有先后地接后半句，远声向两侧散去 |
| captain，west4，children，rioter，roar | 程远志先下令，稍后阵前再喊。乡人向西跑，近处呼喊跟人从右向左移 |
| command2，lord，zhang，move，tiger，shot | 刘备在四种队伍下分别分兵。关羽、张飞、双人和自由重访各有五秒答令 |
| win，command2 | 先救人，再由刘备说出下一回的隐忧 |

## 重混与导出

从仓库根目录运行。需 Python、NumPy、SciPy、SoundFile、FFmpeg、Node、Sharp、Playwright 和本机 Chrome。目标路径为新目录，防止误改已发的试听文件。

```sh
mkdir -p /tmp/zhuo-audio
python3 tools/ink_score.py --music /path/to/imperial-china-cinematic.mp3 \
  --target /tmp/zhuo-audio --release /tmp/zhuo-audio/ch01-voice.m4a
node tools/prologue-plates.cjs /tmp/zhuo-audio/master.webp 93 1774
node tools/ink-film.cjs /tmp/zhuo-audio/overture.mp4 \
  /tmp/zhuo-audio/master.webp /tmp/zhuo-audio/chapter.wav
```

[制作脚本](../../tools/ink_score.py) 在 48 kHz 工作。可单听 voices、orchestra、floor 三条 WAV 查演出、原曲和环境，再核对 chapter.wav 的片名与入帐。导出游戏版时，两份 M4A 要一起更新。ch01-voice 是 58.25 秒的多分支成品，zhuo-field 是供战斗按乐句调度的 29.44 秒素材。两者直接顺播听不到实际剪接。分支由 [导演时钟](../../src/director.js) 选定，战斗由[播放器](../../src/audio.js)衔接。旧的 chapter_voice、prologue_score、zhuo_coda 脚本只用于重访旧版本。

若录制真人试演，先保留一次连续表演，按实际换气重定 principal 和 charge 的切点、字幕和镜头。替换干声前保留来源、表演者许可和使用范围。不要仅对齐字数或机械缩短录音。
