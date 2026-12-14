# 《斗武：三国》 Character Casting Bible · 六将角色设定图库 v1.0

**目标：建立可复用的唯一视觉身份基准，而非每次生成一套新角色。** 六张实际图像设定板由现行游戏的真实全身立姿、高分辨率头像原画（闭口/呼战）组成，另保存全身、原画谱系、动作及骑姿的 Git blob 快照。本次没有重新设计六将，也没有虚构此前不存在的背面或左右正交图。

![六将现行同尺](masters/lineup.jpg)

[机器可读身份注册表](index.json) · [一致性协议](CONSISTENCY-PROTOCOL.md) · [四视图缺口与验收](TURNAROUND-STATUS.md) · [离线导出参考PNG](export_reference_images.py)

## 后续设计候选（已归档，独立审核）

[六将五视图、头像、表情、衣甲和骑乘图](review-candidates/README.md) · [候选版本数据](review-candidates/index.json)。候选来自动态漫画审核分支，作为后续设计参考；未重新审核，不替换本页的身份基准。四视图状态按正式基准台账与候选审核分开。

## 六名核心角色（打开图片与独立卡）

| Casting ID | 全身现有原图 | 人物档案与设定板 | 当前视角状态 |
|---|---|---|---|
| CAST-GUAN · 关羽 | ![关羽](masters/guan/standing.webp) | [角色卡](characters/guan.md) · [设定板](sheets/guan-identity-reference.svg) | 全身右向斜侧、闭口及呼战头像；中性正交四视仍待绘制 |
| CAST-ZHANG · 张飞 | ![张飞](masters/zhang/standing.webp) | [角色卡](characters/zhang.md) · [设定板](sheets/zhang-identity-reference.svg) | 全身右向斜侧、闭口及呼战头像；中性正交四视仍待绘制 |
| CAST-ZHAO · 赵云 | ![赵云](masters/zhao/standing.webp) | [角色卡](characters/zhao.md) · [设定板](sheets/zhao-identity-reference.svg) | 全身右向斜侧、闭口及呼战头像；中性正交四视仍待绘制 |
| CAST-HUANG · 黄忠 | ![黄忠](masters/huang/standing.webp) | [角色卡](characters/huang.md) · [设定板](sheets/huang-identity-reference.svg) | 全身右向斜侧、闭口及呼战头像；中性正交四视仍待绘制 |
| CAST-MA · 马超 | ![马超](masters/ma/standing.webp) | [角色卡](characters/ma.md) · [设定板](sheets/ma-identity-reference.svg) | 全身右向斜侧、闭口及呼战头像；中性正交四视仍待绘制 |
| CAST-WEI · 魏延 | ![魏延](masters/wei/standing.webp) | [角色卡](characters/wei.md) · [设定板](sheets/wei-identity-reference.svg) | 全身右向斜侧、闭口及呼战头像；中性正交四视仍待绘制 |

## 高分辨率面部原画（保留原始文件）

![关羽、张飞、赵云的面部母版](masters/portraits/face-atlas-0.webp)

![黄忠、马超、魏延的面部母版](masters/portraits/face-atlas-1.webp)

上排闭口、下排呼战，均为现有头像，不能算两个独立角度。每格512×512，索引记录精确裁切坐标。使用脚本离线导出独立PNG，不需要网络或再次生成。六张SVG设定板自包含原始WebP数据，可下载在浏览器打开；如GitHub预览器限制嵌入图，以上原始WebP仍可正常使用。图像文件与原始资产的 Git blob SHA 相同，保留来源路径与版本；没有新增经审查的四视图原画。

## 现行装备、骑姿及同尺校阅

![装备状态](masters/equipment-states.jpg)

[骑姿同尺](masters/mounted-lineup.jpg) · [武器同尺](masters/weapon-scale.jpg) · [兵器图集](masters/armaments.webp) · [战马图集](masters/horse.webp) · [角色合绘](masters/ensemble.jpg)。动作图为校验战斗姿态，不证明背面或真实侧面。共享战马是现有实现，不暗示各武将真实坐骑。

## 使用规则

先选择 CAST ID 与 revision → 实际读取同一人物的面部/身体母版 → 对照衣甲、尺寸、兵器、左右细节 → 输出候选 → 与基准并排人工审核 → 通过后登记新的受控 revision。跨关卡、动态漫画、对话、肖像、实际游戏帧一律遵守同一规则。禁止从独立文字提示或单张历史图重新设计人物。具体见 [一致性协议](CONSISTENCY-PROTOCOL.md)；四视图尚未完成见 [验收台账](TURNAROUND-STATUS.md)。

本目录为项目自有图像快照和视觉规范，不是历史人物真实肖像，不加入运行包。保留既有项目 [资产声明](../../../ASSETS.txt) 与 [历史图像证据](../../../references/historical-reference/visual-atlas/README.md)；后者决定时代真实性，本目录决定本作身份连续性。未经核验的第三方照片不得成为项目原创素材。