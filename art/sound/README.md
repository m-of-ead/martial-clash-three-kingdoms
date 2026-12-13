# 涿郡破黄巾 · 声音素材和制作

[手机片头](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-153929e1-phone.mp4) · [高清片头](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-153929e1.mp4) · [手机实录](https://m-of-ead.github.io/martial-clash-three-kingdoms/preview/ink-153929e1-entry.mp4) · [镜头与声音时间表](../../docs/narrative/prologue/mix.md)

## 来源

Music: Imperial China Cinematic by Shane Ivers - [Silverman Sound](https://www.silvermansound.com)

[原曲](https://www.silvermansound.com/free-music/imperial-china-cinematic) © 2016 Shane Ivers，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 节选、重新剪辑，与对白和拟音混合。

署名随游戏内操作指南、ASSETS.txt、三份 AAC 及本轮放映文件保存。配乐不在旧版 CC0 声明范围内。未把未剪辑的原曲或第三方工具、模型放进仓库。复现时从上述作者页取得原版 MP3，SHA-256 为 `4a8bf29f72af49ad3e031f2c4f6c4bc05af2b2fadc2013dccb4dbaa4e800bc54`。

对白用 [Qwen3-TTS 1.7B VoiceDesign 的 8 位 MLX 权重](https://huggingface.co/mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-8bit) 在本地生成。权重页面标注 Apache 2.0。按文字设计虚构人物声线，未使用真人样声或仿声。模型许可与游戏各项资产的发行评审分开。[录音单](performance.json) 保存文本、说戏方向、采样参数及种子。[25 条单声道干声](booth/) 为 24 kHz FLAC。当前取用其中 24 条，保留上一版 [rumble](booth/rumble.flac) 供复核，合成器无需随包加载。人物语气和自然程度仍需听审。

| 录音 | 角色及剪辑决定 |
|---|---|
| [kindling](booth/kindling.flac) | 成年后的孩子对身边的人回忆父亲。采用种子 626 的一次连续表演，保留原调、语速和呼吸，只挪动句间空隙。说到父亲背他跑时才急起来 |
| sage2，echo，echo2，echo3，callStone，callHill，callBaritone，callEast，callRoad | 张角领诵。八个分别合成的声部在 20.006 至 20.389 秒之间陆续应和。变身时重新听到开场的誓词 |
| oldGate，rollCall | 山坡、村口和撤离声中的远近呼喊 |
| captain，west4，children，rioter，roar | 程远志先下令，稍后阵前再喊。乡人向西跑，近处呼喊跟人从右向左移 |
| command2，lord，zhang，move，tiger，shot | 刘备在四种队伍下分别分兵。关羽、张飞、双人和自由重访各有五秒答令 |
| win，command2 | 先救人，再由刘备说出下一回的隐忧 |

## 实地录音

[剪辑表与原件校验值](../../tools/zhuo_foley.py) · [十一段干声](foley.flac) · [混音位置](../../tools/ink_score.py) · [游戏触发点](../../src/audio.js)

| 来源及登记日 | 原件与选用段 | 许可与本作处理 |
|---|---|---|
| [Horse gallop on different surfaces](https://opengameart.org/content/horse-gallop-on-different-surfaces) · congusbongus，2024-09-27 | [hoof.zip](https://opengameart.org/sites/default/files/archive_2.zip) 中的 ground.mp3 和 grass.mp3 | 合辑 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。随包署名表将 [D4XX](https://freesound.org/people/D4XX/sounds/564628/) 和 [StephenSaldanha](https://freesound.org/people/StephenSaldanha/sounds/165532/) 两项列为 [CC0](https://creativecommons.org/publicdomain/zero/1.0/)。剪出两种落蹄，按马步和远近重排 |
| [Footsteps Leather, Cloth, Armor](https://opengameart.org/node/6197) · HaelDB，2011-12-02 | [step.zip](https://opengameart.org/sites/default/files/footsteps.zip) 中的布鞋、皮革和两段金属碰撞 | 选用 [CC0](https://creativecommons.org/publicdomain/zero/1.0/)，剪短、滤波，按移步与接触声混合 |
| [Fabric Rustling](https://opengameart.org/content/fabric-rustling) · Iochi Glaucus，2022-03-08 | [fabric.ogg](https://opengameart.org/sites/default/files/rustling.ogg) 的 16.59 和 10.61 秒起 | [CC0](https://creativecommons.org/publicdomain/zero/1.0/)，取衣袖和布帛声，按方向移动 |
| [Thunder / Lightning Ambience - Field Recording](https://opengameart.org/content/thunder-lightning-ambience-field-recording) · Gregor Quendel，2022-06-26 | [original-thunder.mp3](https://opengameart.org/sites/default/files/gregor_quendel_-_free_thunder_ambience_-_mp3_0.mp3) 的 296.151、611.315、642.798 秒起 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，剪录、滤波和混合。在山外、张角雷阵和落地时用不同距离表达 |

仓库包含重混所需的 9.98 秒 FLAC。仅重做剪辑时才需将表内四份文件按表中名字保存到同一目录，运行 `python3 tools/zhuo_foley.py /path/to/originals /tmp/foley.flac`。脚本逐项核对 SHA-256，只读指定录音。音频来源声明随离线包的 [ASSETS.txt](../../ASSETS.txt) 保留。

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

[制作脚本](../../tools/ink_score.py) 在 48 kHz 工作。可单听 voices、orchestra、floor 查演出、原曲与环境，location 是环境中的实地录音，再核对 chapter.wav 的片名与入帐。导出游戏版时，三份 M4A 要一起更新。ch01-voice 是 58.25 秒的多分支成品，zhuo-field 是供战斗按乐句调度的 29.44 秒素材。zhuo-foley 是分段调用的脚步、布声与雷声。三份文件直接顺播都与实机听感不同。分支由 [导演时钟](../../src/director.js) 选定，战斗由[播放器](../../src/audio.js)衔接。旧的 chapter_voice、prologue_score、zhuo_coda 脚本只用于重访旧版本。

若录制真人试演，先保留一次连续表演，按实际换气重定 principal 和 charge 的切点、字幕和镜头。替换干声前保留来源、表演者许可和使用范围。不要仅对齐字数或机械缩短录音。
