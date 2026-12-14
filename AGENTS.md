# 项目交接

项目目标见用户《Warriors of the Three Kingdoms》简报。指定远端 m-of-ead/3K_Warriors。开发版始终保留可玩入口与静态包。正式完成须逐项满足 [A–F](docs/qa/README.md)。默认入口为十一章历史主线，详见[战役与装备](docs/chronicle.md)。chronicle.v1 保存招募与通关进度，chronicle-entry.v1 保存本次章节起点。九关原型与三章别传只供旧档续玩，分别使用 journey 和 save。优先读 [原版规范](docs/original-game-specification.md)、[美术规范](docs/modern-art-direction.md) 和 [人物研究](docs/roles/profiles.md)。新历史战役简报以及用户关于专属兵器、角色比例、受击掉装和保留战场画风的修订优先。

## 角色标定

先读 [行军及校阅](docs/march.md)和[名册](docs/roles/README.md)。渲染保持统一图集密度，人物按面腰、马匹按臀至肩峰标定。更换图集时复核标点并重跑尺寸表、镜头测量和战斗测试。

## 恢复顺序

1. 检查 `git status`、[研究记录](docs/research/README.md)、[设计](docs/design.md)、[验收](docs/qa/README.md)。原作测量、推断与独立调参保持区分。不得发布商业代码、ROM、图像、声音、录屏或存档。
2. 先跑 `node --test tests/*.test.js`。修改数据后运行 `node tools/spec.cjs`，资产变化用 `python3 tools/art.py` 重建图集。代码变化运行 `python3 tools/build.py`，对解包后的 ZIP 跑 `node tests/browser.cjs`，macOS 可加 `bash tests/ios/run.sh`。比较 browser.json、ios.json 与 dist/inventory.json 中的包摘要。
3. 下一轮优先获得可合法逐帧观测的同版基准，校准步战速度、空击时长及命中停顿。浏览器既有样本能验证骑乘相对位移。录像采样不能证明内部原生帧。保留同场景、同角色、同尺度的私有对照，仓库只收数值。
4. 美术先补齐关羽动作过渡、投摔双方配合、跨鞍与转身动画，再做同场景 3D 预渲染与实时路线对照。先做玩家评审，重点评审十一章难度、失械后夺回专兵的机会、纵深贴地和动作衔接。
5. 真机回归需 Safari 主屏、Android Chrome、MakeTap 安装环境、蓝牙手柄。长期跑帧耗时、触控延迟、峰值内存和温升。最终发布前审查商标、生成资产相似性与分发授权。

## 资源

运行包完全本地。art/*.webp 是可恢复母版，PNG 初稿只在初始工作区。私有实验图像在系统临时目录，可能被清理，复现方法见 tools/capture.cjs 和 tools/measure.py。REA 版本与隔离安装方法见研究记录。没有常驻自动任务。


## Reference Library（唯一资料入口）

任何历史、场景、服饰、道具和角色设计任务先读取 [统一参考库](references/README.md) 及 [历史视觉图册总索引](references/historical-reference/visual-atlas/index.json)。新增资料归入已有分类，按馆藏号、源图 URL、Git blob、角色 CAST ID 去重。历史证据、后世摹本、原创复原与角色候选明确区分；保留原图权利和出处。优先引用已实际归档的图像；待下载仅标记为待下载。分支研究结束后仅将参考资料增量纳入 main，不覆盖已批准资产，也不建立平行长期图录。六将身份基准与候选见 [Casting](docs/roles/casting/README.md)。
