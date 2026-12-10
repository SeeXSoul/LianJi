# 素材来源与许可（CREDITS）

本项目的代码、文本与 SVG 图形均为原创，采用 [MIT](../LICENSE) 许可。

## 当前使用的素材

| 素材 | 位置 | 来源 | 许可 |
| --- | --- | --- | --- |
| 动作肌群示意图 | `js/ui.js`（内联 SVG） | 本项目自行绘制 | MIT |
| 器械线框图标 | `js/ui.js`（内联 SVG） | 本项目自行绘制 | MIT |

## 引入外部素材的规则

1. 只接受 **CC0 / CC-BY / CC-BY-SA / 自有版权** 的图片与视频。
2. CC-BY 类必须在本文件登记：素材名、作者、来源链接、许可、改动了什么。
3. 不接受来源不明的「网上找的」图片或视频；不接受从商业课程、付费 App、教材扫描件里截取的素材。
4. 登记站外视频（如 B 站 BVID）不算引入素材，但只存 ID，不下载、不转存、不托管视频文件。

## 视频登记的处理方式

`js/videos.js` 只保存视频 ID，播放时由原平台提供播放器与流量。若版权方要求下架，删除对应一行即可，不涉及本仓库的再分发。

## 器械示意图（AI 生成）

| 文件 | 器械 | 视角 | 模型 | 生成日期 |
| --- | --- | --- | --- | --- |
| push-machine-front.jpg | push-machine | front | doubao-seedream-4-0-20260415 | 2026-12-09 |
| leg-press-side.jpg | leg-press | side | doubao-seedream-4-0-20260415 | 2026-12-09 |
| lat-pulldown-front.jpg | lat-pulldown | front | doubao-seedream-4-0-20260415 | 2026-12-09 |
| seated-row-side.jpg | seated-row | side | doubao-seedream-4-0-20260415 | 2026-12-09 |
| hip-abduction-front.jpg | hip-abduction | front | doubao-seedream-4-0-20260415 | 2026-12-09 |
| treadmill-side.jpg | treadmill | side | doubao-seedream-4-0-20260415 | 2026-12-10 |
| dumbbell-front.jpg | dumbbell | front | doubao-seedream-4-0-20260415 | 2026-12-10 |
| squat-rack-front.jpg | squat-rack | front | doubao-seedream-4-0-20260415 | 2026-12-10 |
| elliptical-side.jpg | elliptical | side | doubao-seedream-4-0-20260415 | 2026-12-10 |
| spin-bike-side.jpg | spin-bike | side | doubao-seedream-4-0-20260415 | 2026-12-10 |
| rower-side.jpg | rower | side | doubao-seedream-4-0-20260415 | 2026-12-10 |
| stair-climber-side.jpg | stair-climber | side | doubao-seedream-4-0-20260415 | 2026-12-10 |
| jump-rope-front.jpg | jump-rope | front | doubao-seedream-4-0-20260415 | 2026-12-10 |
| leg-curl-side.jpg | leg-curl | side | doubao-seedream-4-0-20260415 | 2026-12-10 |
| leg-extension-side.jpg | leg-extension | side | doubao-seedream-4-0-20260415 | 2026-12-10 |
| shoulder-press-front.jpg | shoulder-press | front | doubao-seedream-4-0-20260415 | 2026-12-10 |
| pec-deck-front.jpg | pec-deck | front | doubao-seedream-4-0-20260415 | 2026-12-10 |
| calf-machine-side.jpg | calf-machine | side | doubao-seedream-4-0-20260415 | 2026-12-10 |
| smith-machine-front.jpg | smith-machine | front | doubao-seedream-4-0-20260415 | 2026-12-10 |
| assisted-pullup-front.jpg | assisted-pullup | front | doubao-seedream-4-0-20260415 | 2026-12-10 |
| cable-station-front.jpg | cable-station | front | doubao-seedream-4-0-20260415 | 2026-12-10 |
| barbell-front.jpg | barbell | front | doubao-seedream-4-0-20260415 | 2026-12-10 |
| adjustable-dumbbell-front.jpg | adjustable-dumbbell | front | doubao-seedream-4-0-20260415 | 2026-12-10 |
| ez-bar-front.jpg | ez-bar | front | doubao-seedream-4-0-20260415 | 2026-12-10 |
| hex-bar-front.jpg | hex-bar | front | doubao-seedream-4-0-20260415 | 2026-12-10 |
| kettlebell-front.jpg | kettlebell | front | doubao-seedream-4-0-20260415 | 2026-12-10 |
| pullup-bar-front.jpg | pullup-bar | front | doubao-seedream-4-0-20260415 | 2026-12-10 |
| resistance-band-front.jpg | resistance-band | front | doubao-seedream-4-0-20260415 | 2026-12-10 |
| trx-front.jpg | trx | front | doubao-seedream-4-0-20260415 | 2026-12-10 |
| foam-roller-front.jpg | foam-roller | front | doubao-seedream-4-0-20260415 | 2026-12-10 |

生成方式：`tools/gen-images.js` 调用火山方舟图片接口，提示词见 `assets/prompts/gear.json`。
图片为 AI 生成的器械参考图，用于帮助识别器械外形，不代表任何真实品牌；机器上的文字为生成伪影。
