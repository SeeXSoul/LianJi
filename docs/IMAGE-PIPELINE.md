# 器械图流水线（火山方舟 / Seedream）

目标：为器械指南生成统一风格的三视图或双视图插画，替换目前的纯文字「怎么认」。

> 说明：生成脚本在**你本机**运行。开发环境在沙箱里不能出网，所以 Key 与调用都由你执行。

---

## 一、开通（一次性，约 10 分钟）

1. 注册/登录 [火山引擎控制台](https://console.volcengine.com/)，完成**实名认证**（个人即可）
2. 进入 **火山方舟（Ark）** → 左侧「开通管理」→ 开通 **图片生成**（Seedream 系列）
3. 左侧 **API Key 管理** → 创建 API Key，复制那串密钥（只显示一次）
4. 左侧 **在线推理 / 模型广场** → 找到图片生成模型，复制**模型 ID**（形如 `doubao-seedream-4-0-...`）
   或创建**推理接入点**，拿到 `ep-` 开头的 ID —— 两种都可以，脚本都认
5. 账户里充一点余额（按张计费，打样 10 张通常几元）

## 二、配置环境变量（Windows PowerShell）

```powershell
setx ARK_API_KEY "你的密钥"
setx ARK_IMAGE_MODEL "ep-xxxxxxxx"      # 或模型 ID
```

设完**重开终端**才生效。验证：

```powershell
echo $env:ARK_API_KEY.Length
```

## 三、打样（先 10 张，别一次跑完 30 台）

```powershell
cd C:\Users\30455\Documents\Projects\fitness-coach

# 1) 先空跑，确认提示词与文件路径都对，不花钱
node tools/gen-images.js --dry-run

# 2) 只跑一台机器，确认风格
node tools/gen-images.js --only push-machine

# 3) 满意后再跑全部 5 台
node tools/gen-images.js
```

参数：

| 参数 | 作用 |
| --- | --- |
| `--dry-run` | 只打印，不调接口 |
| `--only <id>` | 只跑某台机器（`push-machine` / `leg-press` / `lat-pulldown` / `seated-row` / `hip-abduction`） |
| `--force` | 覆盖已存在的图 |

输出：`assets/gear/<id>-<view>.png`，同时写 `assets/gear/manifest.json`（记录模型、提示词、日期，供 CREDITS 使用）。

## 四、验收标准

一张图能进页面，要同时满足：

- [ ] 机器结构合理：没有悬空零件、螺旋弹簧、多余把手
- [ ] 三个高亮色块只有红/黑/灰，红色是**平涂硬边**，不是喷雾渐变
- [ ] 人物姿势自然：肘角、膝盖角度可信，手脚不穿模
- [ ] 无文字、无水印、无 logo（请求体已带 `watermark: false`；若有水印说明该模型不支持关闭）
- [ ] 视角正确：正面 / 侧面没有混

不合格就改提示词重跑，别用后期修补。

## 五、压缩

```powershell
python tools/optimize-images.py
```

- 长边压到 800，转 WebP，循环降质直到 ≤ 80KB
- 输出 `assets/gear/*.webp`，页面用这一份；原始 PNG 用于 `--force` 重跑时可留可删

## 六、接进页面（下一步，待做）

数据结构预留：

```js
// js/data.js 的 GEAR 条目上增加
images: { front: 'assets/gear/push-machine-front.webp', side: '...' }
```

UI 侧计划：卡片顶部横排 1～2 张图，下面一行图注（原「怎么认」压成一句话）。同时出 lite / full 双构建：

- `lite`：不含图（当前单文件版），离线可用
- `full`：含图，走 Pages

## 七、成本与限速

- 图片按张计费，打样 10 张 ≈ 几元；全部 30 台 × 2 视角 ≈ 60 张
- 脚本默认每张间隔 800ms、失败重试 3 次（指数退避），避免触发限流
- 同一提示词可以固定 `seed` 复现；改风格时再换 seed

## 八、常见报错

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `HTTP 401` | Key 错了或没生效 | 重开终端；确认用 `setx` 设的 |
| `HTTP 404 model not found` | 模型 ID / 接入点写错，或未开通 | 回控制台复制；确认已开通图片生成 |
| `HTTP 429` | 触发限流 | 等几分钟，或把间隔调大 |
| 内容审核拒绝 | 提示词含敏感描述 | 删掉可能被误判的词（如具体身体部位代称） |
| 图里有水印 | 该模型不支持关闭 | 换 Seedream 新版模型，或后期统一裁边 |

## 九、素材合规

所有生成结果在 `docs/CREDITS.md` 登记：模型名称与版本、生成日期、提示词摘要。
页面注明「示意图，AI 生成」，不宣称是真人示范。
