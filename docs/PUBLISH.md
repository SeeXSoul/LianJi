# 发布与协作手册

面向仓库所有者。第一次发布照着做一遍，以后只需要看「日常改动」。

---

## 已上线信息（2026-12-08）

| 项目 | 值 |
| --- | --- |
| 仓库 | https://github.com/SeeXSoul/LianJi |
| Pages | https://seexsoul.github.io/LianJi/ |
| 分支 / 目录 | `main` / `/ (root)` |
| 部署方式 | Deploy from a branch（内部走 `pages build and deployment` 工作流） |

**路径大小写敏感**：仓库名是 `LianJi` —— 首字母 L 大写、中间的 J 也大写，两个 i 都是小写。
Pages 项目地址必须一模一样写成 `/LianJi/`。写成 `/lianji/` 或 `/Lianji/`（J 写成小写）
都会拿到 GitHub 的通用 404（*There isn't a GitHub Pages site here*），看起来像「没部署成功」，
其实只是大小写不对。引用线上地址时直接从这张表复制，不要手打。


## 一、现状（2026-12-08）

- 本地仓库：`C:\Users\30455\Documents\Projects\fitness-coach`
- 分支：`main`，已有提交 `f3b8949`（v0.1.0）
- 远程：**还没配**
- 协议：MIT

---

## 二、在 GitHub 建空仓库

打开 <https://github.com/new>：

| 选项 | 填什么 |
| --- | --- |
| Repository name | `LianJi`（与 Pages 路径一致；大小写会影响访问地址） |
| Visibility | `Public`（Pages 免费版要求公开） |
| Add a README file | **不勾** |
| Add .gitignore | **不勾** |
| Choose a license | **不勾** |

> 这三个钩子都不要勾。本地已有提交，GitHub 再自动建一个提交，第一次 push 会报 `non-fast-forward`。

点 Create repository，拿到仓库地址。

---

## 三、第二步详解：把本地仓库连到 GitHub

### 3.1 地址从哪来

创建完仓库，页面会显示：

```
https://github.com/<你的用户名>/lianji.git        ← HTTPS
git@github.com:<你的用户名>/lianji.git            ← SSH（需要先配公钥）
```

推荐 HTTPS，第一次 push 会弹一次浏览器登录，之后自动记住。

### 3.2 三条命令

在任意终端（PowerShell / CMD / Git Bash 都行）：

```bash
cd C:\Users\30455\Documents\Projects\fitness-coach
git remote add origin https://github.com/<你的用户名>/lianji.git
git push -u origin main
```

逐条解释：

| 命令 | 作用 | 说明 |
| --- | --- | --- |
| `git remote add origin <URL>` | 给「那台远程仓库」起个别名叫 `origin` | 只做一次。别名叫什么无所谓，但全世界的教程都叫 origin |
| `git push -u origin main` | 把本地 `main` 推上去，并建立跟踪关系 | `-u` 只用在第一次；之后直接 `git push` 就行 |

### 3.3 认证

HTTPS 第一次 push 会：

1. 弹出一个 Git Credential Manager 窗口，里面是 GitHub 授权页面；
2. 浏览器登录 GitHub → 点 Authorize → 窗口自动关闭；
3. 终端显示 `branch 'main' -> 'main'`，完成。

如果没弹窗口、而是直接在终端问密码：**GitHub 不接受账号密码**，要用 Personal Access Token：

1. GitHub → Settings → Developer settings → Personal access tokens → **Tokens (classic)**
2. Generate new token → 勾 `repo` → 设个 30 天过期
3. 复制那串 `ghp_...`，**当作密码粘进终端**（粘贴时屏幕不显示，正常）

Token 等同于密码，别写进任何文件、别提交到仓库。

### 3.4 验证成功

```bash
git remote -v          # 应显示 origin 的 fetch/push 两行
git log --oneline      # 应能看到 f3b8949
```

浏览器打开 `https://github.com/<你的用户名>/lianji`，应能看到 26 个文件和 README。

### 3.5 出错怎么办

| 报错 | 原因 | 处理 |
| --- | --- | --- |
| `remote origin already exists` | 之前配过 | `git remote set-url origin <新地址>` |
| `remote: Repository not found`，且 `git remote -v` 里的地址带「你的用户名」 | 把示例里的 `<占位符>` 连同尖括号一起粘进去，Git 真的去请求一个叫「你的用户名」的账号 | `git remote set-url origin https://github.com/<真实用户名>/lianji.git`，再 `git push -u origin main`；尖括号本身不删掉就是这个结果 |
| `! [rejected] main -> main (non-fast-forward)` | 远端有本地没有的提交（建仓库时勾了 README） | `git pull --rebase origin main` 再 `git push` |
| `Permission denied (publickey)` | 用了 SSH 地址但没配公钥 | 换回 HTTPS 地址，或去配 SSH key |
| `Repository not found` | 地址拼错，或仓库是私有的且未登录 | 核对用户名/仓库名 |
| `Authentication failed` | 用了账号密码 | 改用 Token（见 3.3） |
| `fatal: not a git repository` | 不在仓库目录 | 先 `cd` 到项目根目录 |

---

## 四、开启 GitHub Pages

仓库 → **Settings** → **Pages**：

- Source：`Deploy from a branch`
- Branch：`main`，目录 `/ (root)`
- Save

等 1～2 分钟，页面顶部会出现 `Your site is live at https://<用户名>.github.io/lianji/`。

根目录的 `index.html` 会作为首页，完整应用直接可用（`js/`、`css/` 都是相对路径）。`lianji.html` 是离线单文件版，也可以单独访问：`.../lianji.html`。

### Pages 一直是 404 怎么办

先分清三种情况，别急着改设置：

**1. 分支上还没有内容（最常见）**

第 2 步的 push 没成功，Pages 拿不到文件，只能返回 404。在本地自检：

```bash
git ls-remote origin
```

- 有输出（能看到 `refs/heads/main` 和提交哈希）→ 远端有内容，是别的原因
- **没有任何输出** → 远端是空的，push 根本没成功

**2. Source 选错**

Pages 的 Source 如果是 `GitHub Actions`，必须存在部署工作流才会发布；本项目默认不带。要么改回 `Deploy from a branch`，要么新增一个 pages 工作流。

**3. 刚保存，还在构建**

保存设置后通常有 1～3 分钟延迟，期间访问是 404。看仓库的 **Actions** 标签，或 Pages 设置页顶部的状态条。

> 判断顺序固定：先 `git ls-remote origin`，再看 Source，最后才等。

---

## 五、补 About

仓库首页右侧 **About** 齿轮：

- Description：`本地优先的健身计划与饮食助手 · 零依赖静态前端`
- Website：上一步的 Pages 地址
- Topics：`fitness` `workout-planner` `nutrition` `offline-first` `vanilla-js` `pwa`

---

## 六、日常改动：谁做什么

**分工：AI 改代码，所有者验收。**

### 6.1 一次改动的完整流程

1. **你提要求**：说清楚想要什么、什么场景下用、不要什么。
2. **我改代码**：改 `js/`、`css/`、`docs/` 等；同时在回复里给三样东西——
   - 改了什么（文件 + 行级说明）
   - 验收方法（打开哪个页面、点哪里、预期看到什么）
   - 风险（会不会影响已有数据、是否需要清缓存）
3. **你验收**：双击 `lianji.html` 或 `npm start`，按验收步骤看一遍；不对就把现象/截图丢回来。
4. **我自检**：`npm test`（逻辑自检 + 渲染自检 + 打包复验）通过才提交。
5. **提交**：我按 `类型: 描述` 写提交信息，一次改动一个提交，方便回滚。

### 6.2 提交信息格式

```
feat: 动作库支持按器械筛选
fix: 替代动作链接在深色底上看不清
data: 补充 12 个自由重量动作
docs: 发布手册补充 Pages 配置
chore: 升级 CI Node 版本
```

### 6.3 回滚

```bash
git revert <提交号>     # 生成一个反向提交，历史保留（推荐）
git reset --hard <提交号>  # 丢弃之后的提交（本地未推送时用）
```

### 6.4 版本发布

```bash
# 1. 更新 CHANGELOG.md 与 package.json 的 version
# 2. 提交后打标签
git tag -a v0.2.0 -m "v0.2.0"
git push origin main --tags
```

GitHub 会自动在 Releases 页面生成一个草稿，配上说明即可。

---

## 七、安全清单（每次提交前）

- [ ] 没有 `.env`、Token、密钥
- [ ] 没有个人绝对路径（`C:\Users\...`）
- [ ] 没有来源不明的图片/视频
- [ ] `lianji.html` 是 `npm run build` 生成的，不是手改的

---

## 附录：常用命令

```bash
git status                  # 看改了哪些文件
git diff                    # 看具体改了什么
git add -A                  # 全部加入暂存区
git commit -m "feat: ..."   # 提交
git push                    # 推送
git log --oneline -5        # 最近 5 条提交
git remote -v               # 远程地址
npm test                    # 提交前自检
```
