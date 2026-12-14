# 烽火三国 · 3K Warriors

原创中文横版街机动作游戏，单人移动 Web / PWA 开发版。故事从 184 年涿郡起兵，一路打到 219 年定军山。新档可选关羽、张飞，随后招募赵云、黄忠、马超与特殊武将魏延。[下载可离线运行的静态包](dist/3K-Warriors.zip) · [十一章战役、角色与来源](docs/chronicle.md)

![六将街机点将](docs/qa/chronicle-free.jpg)

## 游玩

解压 ZIP 后打开根目录的 `index.html`。也可以在解包目录执行 `python3 -m http.server 8000 --bind 127.0.0.1`，在浏览器访问本机 8000 端口。PWA 离线缓存需要 HTTPS 或 localhost，并首次在线完成安装。游戏资源全部随包提供。

- 键盘方向键或 WASD 八向移动，J 攻击，K 跳跃，I 或 ↓↑J 发名技，L 或攻击加跳跃发绝技。双击左右可冲刺，近身移动中按攻击可擒投。Esc 暂停。
- 触屏摇杆和 A、B 支持同时按。技键发动名技，绝键消耗 50 气。黄忠可长按攻击后松手蓄射。骑乘时按 B 扬蹄，↓+B 主动下马。
- 满血骑马带专兵出阵。伤至七成血落马，仍能持械步战。伤至四分之一血失械，徒手走近本人兵器可拾回，地上保留 30 秒。关羽、张飞、赵云和马超的长兵在持握、骑乘及掉落时沿用同一长度。[六将装备状态](docs/qa/equipment-states.jpg) · [兵器同尺](docs/qa/polearm-scale.jpg)
- 自动保存章节起点、已过章节和招募结果。每章胜利后可换将，主线通关后自由挑战。旧九关和旧别传存档可在原设备继续，进度单独保存。入口参数 `?select=1` 打开当前章节点将，`?arsenal=1` 打开同尺兵器对照，`?cast=1` 展开全员比例校阅。

## 验证与复现

Node 20+ 执行 `node --test tests/*.test.js`。Python 3 运行 `python3 tools/build.py` 可重建 ZIP、服务工作线程与校验清单。使用 Pillow 运行 `python3 tools/art.py` 可从项目母版重建图集。浏览器回归用 Playwright 与本机 Chrome，运行 `node tests/browser.cjs`。设置 `SKIP_VIDEO=1` 可跳过实时录像。macOS 的 `bash tests/ios/run.sh` 使用一次性 iPhone 模拟器。[本轮实测与剩余验收](docs/chronicle.md) · [安装包清单](dist/inventory.json) · [项目交接](AGENTS.md)

## 研究与原创资产

保留了原街机人物核对表、实玩证据、汉代参考和独立美术记录。新战役沿用自制战场与原创人物，采用独立编队、剧情和数值。正式发行仍待真机、玩家与独立知识产权审查。代码与文档采用 MIT，项目自制美术和合成音频的声明见 ASSETS.txt。[原街机人物对照](docs/roles/original-cast.md) · [实玩研究](docs/research/README.md) · [美术来源](art/prompts.json) · [资产声明](ASSETS.txt)


## 统一参考资料库

[历史视觉、文物原图、角色 Casting、场景道具、服装甲胄及历史地图](references/README.md)。资料统一以 main 分支为入口，与游戏运行资源分离。
