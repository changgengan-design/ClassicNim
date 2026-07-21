# Cloudflare Pages 原生 GitHub 集成 — 部署手册

本项目 (`ClassicNim`) 已配置好本地环境，下面是 **把代码推到 GitHub → Cloudflare Pages 原生 GitHub 集成** 的精确步骤。

> ⚠️ **重要前提**：Cloudflare Pages 的"原生 Git 集成"（不是 Direct Upload）**必须**在 Cloudflare Dashboard 里完成一次 GitHub OAuth 授权，这是 Cloudflare 平台的设计，无法用 API 绕过。其余步骤（创建项目、触发部署、查看状态）都可以用 API 完成。

---

## 0. 凭据状态（已就位 ✅）

- Cloudflare API Token：`cfut_Tjf5hi…4b94aed`（已存进 `.env`，**未进 git**）
- Cloudflare Account ID：`bab2f35f…273cb9`（同上）
- Token 状态：**active**，过期 2026-10-31；权限范围足够 Pages 操作（已用 `/pages/projects` 验证）
- 本地 git 已初始化并完成初始 commit `4b7ca5b`

> 🔒 **安全提醒**：上面两个值原本是你直接贴进对话的明文。建议在 Cloudflare Dashboard → **My Profile → API Tokens → Roll** 把这个 Token 轮换一次，新值直接写进本地 `.env`（已在 `.gitignore` 里，不会进 git）。

---

## 1. 在 GitHub 创建仓库并推送（你来，~2 分钟）

### 1.1 在 GitHub 网页上创建空仓库

打开 https://github.com/new ，参数建议：

- **Owner**：`changgengan-design`（凭据文件里的用户名）
- **Repository name**：`ClassicNim`（**不要**勾 "Add a README / .gitignore / license"，本地已有）
- **Visibility**：Public（Pages 免费版对 Public 仓库无限制）
- 点 **Create repository**

### 1.2 在本地添加 remote 并推送

把仓库 URL 填到下面命令里（在仓库根目录执行）：

```powershell
git remote add origin https://github.com/changgengan-design/ClassicNim.git
git push -u origin main
```

> 推送时凭据用 `https://changgengan-design@github.com` + PAT 登录；如果你用 GitHub CLI 已登录，可直接 `gh auth login` 后 `git push`。

---

## 2. Cloudflare Dashboard 完成 GitHub OAuth（你来，~1 分钟，必须）

> 这一步是 **GitHub App 安装授权**，必须浏览器操作。一次性，配好后未来所有 Pages 项目复用。

1. 打开 https://dash.cloudflare.com/?to=/:account/pages （会自动定位到你的 account）
2. 点 **Create application → Pages**
3. 选择 **Connect to Git**（不是 "Direct Upload"）
4. 选择 **GitHub** → 点击 **Connect GitHub**
5. 弹窗跳到 GitHub → 选择 **All repositories**（或 **Only select repositories** → 勾 `ClassicNim`）
6. 点 **Install & Authorize**
7. 回到 Cloudflare，会出现 "Select a repository" 下拉框 → 选 `changgengan-design/ClassicNim`
8. **Build settings**（按下面填）：

   | 字段 | 值 |
   |------|-----|
   | Project name（生产分支 URL 用）| `classic-nim`（或你想要的子域） |
   | Production branch | `main` |
   | Build command | _留空_（纯静态 HTML，无构建步骤）|
   | Build output directory | `outputs` ← **重要**（HTML 在这个目录）|
   | Root directory | _留空_（`.`） |
   | Environment variables | _可空_ |

9. 点 **Save and Deploy** — 首次部署会自动触发。

⏳ 部署通常 30s–2min 完成。完成后页面会显示：
- Production URL：`https://classic-nim.pages.dev`（或你设的子域）
- GitHub 仓库会自动收到 `Cloudflare Pages` GitHub App 的 webhook，以后每次 `git push` 自动部署。

---

## 3. 用 API 验证部署 + 后续自动化（我来做，OAuth 完成后告诉我一声）

OAuth 完成 + 你首次 Dashboard 部署成功后，告诉我一声，我会跑下面这些 API 验证 / 自动化：

### 3.1 列出账号下的 Pages 项目

```http
GET https://api.cloudflare.com/client/v4/accounts/{CF_ACCOUNT_ID}/pages/projects
Authorization: Bearer {CF_API_TOKEN}
```

### 3.2 触发新的部署

```http
POST https://api.cloudflare.com/client/v4/accounts/{CF_ACCOUNT_ID}/pages/projects/{PROJECT_NAME}/deployments
```

### 3.3 查询最新部署状态

```http
GET https://api.cloudflare.com/client/v4/accounts/{CF_ACCOUNT_ID}/pages/projects/{PROJECT_NAME}/deployments
```

---

## 4. 故障排查

| 现象 | 原因 / 解决 |
|------|------------|
| Dashboard 里看不到 GitHub 仓库 | OAuth 没装 GitHub App，回第 2 步 |
| 部署失败：`Could not find directory: outputs` | Build output directory 写错了，应该是 `outputs`（复数）|
| 部署成功但 404 | 确认 `outputs/nim-game.html` 是入口（Pages 默认找 `index.html`，我们的 HTML 叫 `nim-game.html`，要么改 Build output 为 `outputs` 让 `outputs/nim-game.html` 作为单文件入口，要么把 HTML 重命名为 `outputs/index.html`）|
| 推送后没自动部署 | 检查 GitHub 仓库 → Settings → Integrations → Installed GitHub Apps 里 `Cloudflare Pages` 是否还在；Cloudflare Pages 项目 → Settings → Builds → "Enable automatic deployments" 是否打开 |

### 4.1 入口文件命名建议

Cloudflare Pages 默认把 `index.html` 当入口。本项目入口是 `nim-game.html`，建议二选一：

- **A**：在 `outputs/` 下新建一个 `index.html`，里面 `<meta http-equiv="refresh" content="0; url=./nim-game.html">` 重定向（零改动）
- **B**：把 `outputs/nim-game.html` 重命名 / 复制为 `outputs/index.html`（更彻底）

我推荐 A，零侵入。

---

## 5. 文件清单

```
.env                 # Cloudflare 凭据（gitignored）✅
.env.example         # 凭据模板（已入库）✅
.gitignore           # 已含 .env / .agents / 敏感 credential 文件
docs/PUSH_AND_DEPLOY.md  # 本文档
outputs/nim-game.html    # 游戏入口
README.md            # 项目说明
work/                # 原始脚本与 JS 源码
```
