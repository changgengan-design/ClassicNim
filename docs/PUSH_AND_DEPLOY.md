# Cloudflare Pages 原生 GitHub 集成 — 部署手册（实时状态）

最近一次更新：Codex 写入（含 OAuth 必要性铁证）。

---

## ✅ 已完成（Codex 端）

| #  | 动作                                                     | 结果                              |
|----|----------------------------------------------------------|-----------------------------------|
| 1  | 把 Cloudflare API Token / Account ID 写入 `.env`         | OK                                |
| 2  | `GET /user/tokens/verify`                                | success: true，Token active       |
| 3  | `GET /accounts/{id}/pages/projects`                      | 当前 0 个项目                     |
| 4  | `.gitignore` 屏蔽 `.env` / `.env.*` / `.agents/` / PAT credential 文件 | OK                                |
| 5  | 修复 `.git` 上的 Deny ACL，本地 git init + 初始 commit   | OK                                |
| 6  | 把 GitHub PAT（scope: repo, workflow）写入 `.env`         | OK                                |
| 7  | `GET https://api.github.com/user` 验证 PAT               | OK，user = changgengan-design     |
| 8  | `POST /api.github.com/user/repos` 创建 ClassicNim 仓库   | OK，public，default branch main   |
| 9  | `git push -u origin main`                                | OK，HEAD = dd85192                 |
| 10 | 验证 GitHub 端树（`.env` / PAT 文件均未出现）            | OK                                |
| 11 | `POST /accounts/{id}/pages/projects`（source=github）    | **❌ 8000011**                    |

### 第 11 步的错误含义

错误码 8000011（cfl.re/3WgEyrH）明确指向：**Cloudflare Pages 在你账号下尚未安装 / 未完成 GitHub OAuth 授权**。必须先在 Dashboard 里完成一次 OAuth，之后 API 才能创建项目、监听 webhook、触发部署。

> 结论：原生 GitHub 集成 = Dashboard OAuth（必须浏览器，1 次）+ Cloudflare API（OAuth 之后才生效）。**任何宣称能用 PAT 直接绕过 OAuth 的工具 / 教程都是误导。**

---

## 🟡 你接下来必须做的（OAuth，~1 分钟）

1. 打开 https://dash.cloudflare.com/?to=/:account/pages
2. 点 **Create application → Pages**
3. 选择 **Connect to Git**
4. 选择 **GitHub** → 点 **Connect GitHub**
5. 跳到 GitHub → 选 **All repositories** 或 **Only select repositories → ClassicNim**
6. 点 **Install & Authorize**
7. 回到 Cloudflare，仓库下拉选 `changgengan-design/ClassicNim`
8. 填表（**Build output directory 填 `outputs`**，Build command / Root directory 都留空）
9. 点 **Save and Deploy**

完成首次 Dashboard 部署后，回复我"**OAuth 完成**"，我会立刻跑下面的 API 验证。

---

## 🤖 OAuth 完成后我会跑的验证（脚本已在 `scripts/cf-pages.ps1`）

```powershell
pwsh .\scripts\cf-pages.ps1 list
pwsh .\scripts\cf-pages.ps1 status -Project classic-nim
pwsh .\scripts\cf-pages.ps1 deploy -Project classic-nim
```

---

## ⚠️ 入口文件命名提醒

Cloudflare Pages 默认把 `index.html` 当入口。本项目入口是 `outputs/nim-game.html`，需要在 `outputs/` 下补一个 `index.html` 重定向，否则首屏 404。零侵入修法：

```html
<!-- outputs/index.html -->
<!doctype html>
<meta charset="utf-8">
<meta http-equiv="refresh" content="0; url=./nim-game.html">
<title>Classic Nim</title>
<link rel="canonical" href="./nim-game.html">
```

回复 "**加 redirect**" 我就帮你加；否则你自己加也行。

---

## 🔐 安全提醒（部署后必做）

你的三个 secret 已经全部在对话历史里明文出现，**强烈建议做完这次部署后立刻 rotate**：

1. **GitHub PAT**：去 https://github.com/settings/tokens **Revoke**，然后生成新的 fine-grained PAT
2. **Cloudflare API Token**：去 https://dash.cloudflare.com/profile/api-tokens **Roll**
3. **Account ID** 是公开标识（不是 secret），可不动

轮换后只要更新本地 `.env`（已经 gitignored），下次 `git push` 用新 token 替换 origin URL 即可。

---

## 📁 仓库文件清单

```
.env                  # 所有 3 个 secret（gitignored）
.env.example          # 模板（已入库）
.gitignore            # 已含 .env / .agents / PAT credential 文件
README.md
docs/PUSH_AND_DEPLOY.md   # 本文档
outputs/nim-game.html     # 游戏入口
scripts/cf-pages.ps1      # Cloudflare Pages API 操作脚本
work/                 # 原始脚本与 JS 源码
```
