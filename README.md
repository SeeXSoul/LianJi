# 练己 · LianJi

[![CI](https://github.com/SeeXSoul/LianJi/actions/workflows/ci.yml/badge.svg)](https://github.com/SeeXSoul/LianJi/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**本地优先的个人训练与饮食助手。** 输入身体数据和可用器械，得到一份能直接照着练的计划：训练分化、动作要点、器械用法、每日餐单，全部在浏览器本地计算，不联网、不上传、不注册。

**在线试用 → [seexsoul.github.io/LianJi](https://seexsoul.github.io/LianJi/)**（零安装，打开即用）

![练己首页](docs/screenshots/home.png)

> A local-first, zero-dependency training & nutrition planner. Everything runs in the browser: workout splits tuned to your equipment and schedule, an exercise library with form cues, gym-machine guides, and a daily meal framework. No server, no account, no tracking.

---

## 为什么有这个东西

市面上的训练 App 大多要求登录、订阅，计划是黑盒生成的；开源自托管方案（wger、workout.cool）能力很全，但部署门槛和「今天到底练什么」之间的距离仍然很远。

练己的取舍很窄，也很具体：

- **只做单机。** 零依赖、纯静态、可离线，双击 `index.html` 就能用。
- **计划可解释。** 动作由「目标 × 器械 × 经验 × 天数」规则表推出，不是模型拍脑袋；每个数字都能追溯到规则。
- **允许缺失。** 器械不够时明说「当前器械练不到背阔肌」，而不是硬塞一个你没法做的动作。

## 功能

| 模块 | 内容 |
| --- | --- |
| 身体与额度 | Mifflin-St Jeor 估算 BMR / TDEE，按目标拆成蛋白质、碳水、脂肪 |
| 训练计划 | 全身 / 上下肢 / 推拉腿三种分化，按每周天数与器械自动排；给出组数、次数区间、组间休息、RPE，并统计每肌群每周组数是否合理；每个训练日自动配 **热身（5～8 分钟）与拉伸** |
| 动作库 | 53 个力量动作 + **23 个热身/拉伸条目**，含要点、常见错误、替代动作、肌群示意图；**57 张 AI 生成示范图**；可按「力量 / 热身 / 拉伸」筛选 |
| 器械指南 | **30 台/类**器械：先教你怎么认出它，再讲怎么调座椅、插销、安全销，以及常见误用 |
| 居家替代 | 没器械也能练：矿泉水瓶、油桶、书包、毛巾、椅子、台阶怎么用，附重量估算与安全提示 |
| 饮食方案 | 一日四餐，每样给克数与宏量营养素；等价交换表；食堂与外食建议 |
| 记录与导出 | 每个动作可勾选本周完成度；计划可导出 Markdown 或打印成 PDF |
| 离线与安装 | PWA：装到手机桌面、断网可用；也可以直接双击 `lianji.html` 全离线使用 |

## 快速开始

```bash
git clone https://github.com/SeeXSoul/LianJi.git
cd LianJi
npm start          # 本地起服务，默认 http://127.0.0.1:8765/
# Windows PowerShell 若提示「禁止运行脚本」，改用：npm.cmd start
# 或者完全绕开 npm：node scripts/serve.js
```

用手机访问线上地址时，浏览器会提示「添加到主屏幕」，装上就是独立 App（离线条目也会缓存）。

不想装 Node 也行：

- **单文件版**：直接双击 `lianji.html`（CSS/JS 全内联，离线可用）。
- **多文件版**：双击 `index.html`。部分浏览器会限制 `file://` 下的本地存储，刷新后档案可能丢失。
- Windows 可双击 `start.bat`，macOS / Linux 用 `./start.sh`。

## 开发

```bash
npm run check   # 计算/计划生成自检 + 界面渲染自检（极简 DOM 桩）
npm run build   # 打包单文件版 lianji.html，并复验内联脚本
npm test        # 两者都跑
```

零构建、零依赖：没有 bundler、没有框架、没有 npm 运行时依赖。改完刷新页面即生效。

数据都在 [`js/data.js`](js/data.js)：30 条器械细则、53 个动作（含居家替代）、食物库、分化模板，纯文本，一行一条。图片生成流水线在 [`tools/`](tools/)，提示词在 [`assets/prompts/`](assets/prompts/)。视频登记表在 [`js/videos.js`](js/videos.js)。

## 加视频（可选）

卡片默认跳转 B 站搜索。想让某个动作在页面内播放，在 `js/videos.js` 里登记即可：

```js
var FB_VIDEOS = {
  'bb-squat': 'BV1xxxxxxxxx',                        // B 站视频 ID，弹层内嵌播放
  // 'pushup': { kind: 'file', src: 'videos/pushup.mp4' },  // 或本地文件，离线可用
};
```

只登记 ID，不下载、不转存视频文件；素材规则见 [docs/CREDITS.md](docs/CREDITS.md)。

## 图片与视频

| 类型 | 数量 | 说明 |
| --- | --- | --- |
| 器械参考图 | 30 张 | AI 生成、无人物，用于认出机器外形 |
| 动作示范图 | 46 张 | AI 生成，覆盖约 37 个动作，器械类以真实机器照片作参考图 |
| 未配图动作 | — | 保留肌群示意图、要点、常见错误，并给出 B 站视频入口 |

图片全部 AI 生成，不代表任何真实品牌，机器上的文字是生成伪影。哪些图通过审核、哪些被撤下、失败规律是什么，都记录在 [docs/ACTION-IMAGES.md](docs/ACTION-IMAGES.md)。

想自己补图：`python tools/optimize-images.py` 压缩，`node tools/gen-images.js --set action --only <动作id>` 重跑单张。

## 器械与居家替代

「器械指南」里每个条目的第一句话都是**怎么认出它**——新手最常卡在「这台机器叫什么、插销插哪」，
所以字段顺序是：识别特征 → 怎么用 → 怎么调 → 安全 → 相关动作 → 没有它怎么办。

没有器械的人看「没器械？用身边的物品」：10 类常见物品（矿泉水瓶、油桶、书包、米袋、椅子、
门框、毛巾、台阶、床沿、桌沿），标了估算重量和替代关系；动作卡片上也会直接给出该动作的居家做法。

## 架构

```
index.html        页面骨架
lianji.html       单文件构建产物（GitHub Pages 也可直接托管）
manifest.webmanifest / sw.js   PWA 安装与离线缓存
icons/            应用图标（192 / 512 / maskable）
docs/screenshots/ README 配图
css/style.css     浅色主题样式（白底卡片）
js/data.js        动作库 / 器械库 / 食物库 / 分化模板
js/videos.js      视频登记表（BVID 或本地 mp4）
js/engine.js      纯函数：热量、计划、餐单、Markdown 导出
js/ui.js          渲染与交互
assets/gear/      器械参考图（30 张 WebP）
assets/action/    动作示范图（46 张 WebP）
assets/prompts/   AI 生图提示词
tools/            生图与压缩脚本
build-single.js   打包单文件版，附带一致性自检
check-engine.js   逻辑自检（5 组典型档案）
check-ui.js       渲染自检（可校验单文件版）
```

`engine.js` 不碰 DOM，可以直接在 Node 里跑；`ui.js` 只读 engine 的输出，不参与计算。

## 数据与隐私

所有输入只写入浏览器 `localStorage`，没有任何网络请求（视频外链除外，且只在你点击时加载）。清除站点数据即全部删除。

## 路线图

见 [docs/ROADMAP.md](docs/ROADMAP.md)。v1.0 已完成器械图与动作图；下一步是周期化训练块、单位制与多语言、真实动作视频。

## 踩坑记录

做这个项目踩过的坑（AI 生图、PWA 缓存、构建脚本、Windows 环境）整理在 [docs/LESSONS.md](docs/LESSONS.md)。

## 参与贡献

欢迎 issue 与 PR，尤其是：动作要点纠错、器械说明补充、食物营养数据校正。请先读 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 免责声明

本工具只做估算与排程，不是医疗建议。热量估算误差通常在 ±10%；动作说明为通用教学口径，不针对个人伤病。有伤、孕期或慢性病请先咨询专业人士。

## License

[MIT](LICENSE)
