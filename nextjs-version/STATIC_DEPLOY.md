# 静态构建与 GitHub Actions 自动部署说明

本项目已配置为 Next.js 纯静态导出（`output: 'export'`），同时自动同步 `BoomFlow` 主仓库的插件市场（`/plugins/index.json` + `.bfpkg`）、更新日志（`/changelog/`）、文档与 Agent Skill（`/docs/` + `/schemas/`），构建后可直接部署到 1Panel 静态网站根目录。

---

## 方式一：GitHub Actions 自动构建并部署到 1Panel（推荐）

仓库已配置 [.github/workflows/deploy.yml](../.github/workflows/deploy.yml)，推送 `main` 或收到 `BoomFlow` 主仓库联动事件后会自动拉取最新插件/文档/日志、构建 `out/`，并通过 SSH + `rsync` 安全同步到你的 1Panel 静态网站目录（自动保留 `.well-known` 证书目录与 `.user.ini`）。

### 1. 在服务器生成专用部署 SSH 密钥（在 1Panel 终端执行）

```bash
ssh-keygen -t ed25519 -C "github-actions-boomflowweb" -f ~/.ssh/boomflowweb_deploy -N ""
cat ~/.ssh/boomflowweb_deploy.pub >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
cat ~/.ssh/boomflowweb_deploy
```

将输出的**完整私钥内容**（包含 `-----BEGIN OPENSSH PRIVATE KEY-----` 和 `-----END OPENSSH PRIVATE KEY-----`）复制备用。

### 2. 在 `BoomFlowWeb` GitHub 仓库配置 Secrets

打开 GitHub 仓库 **Settings → Secrets and variables → Actions → Secrets**，新增以下 4 个必填项（外加 1 个可选端口）：

| Secret 名称 | 说明 | 示例 |
| :--- | :--- | :--- |
| `DEPLOY_HOST` | 服务器公网 IP 或域名 | `1.2.3.4` |
| `DEPLOY_USER` | SSH 登录用户名 | `root`（或专用部署用户） |
| `DEPLOY_SSH_KEY` | 第 1 步生成的完整私钥内容 | `-----BEGIN OPENSSH PRIVATE KEY-----...` |
| `DEPLOY_REMOTE_DIR` | 1Panel 静态站点根目录（可在 1Panel 网站列表查看） | `/opt/1panel/www/sites/flow.boooom.cn/index` |
| `DEPLOY_PORT` *(可选)* | SSH 端口，留空默认 `22` | `22` |

> [!NOTE]
> 请确保服务器已安装 `rsync`（Ubuntu/Debian：`apt install -y rsync`；CentOS/Rocky：`dnf install -y rsync`）。

### 3. （可选）配置 `BoomFlow` 主仓库自动联动更新官网

当你合并新插件到 `BoomFlow/plugins-catalog/` 或打新版本 Tag 发布 `docs/releases/` 时，如果想让官网自动重新构建上线：

1. 在 GitHub 生成一个 Fine-grained Personal Access Token（仅授予 `BoomFlowWeb` 仓库的 **Contents: Read and write** 权限）。
2. 在 `BoomFlow` 主仓库的 **Settings → Secrets and variables → Actions → Secrets** 中新增 `BOOMFLOW_WEB_DISPATCH_TOKEN`。
3. 如你的官网仓库名不是 `boooomkoko/BoomFlowWeb`，在 **Variables** 中补充 `BOOMFLOW_WEB_REPO`。

---

## 方式二：本地手动构建与上传 1Panel

```bash
cd nextjs-version
pnpm install
pnpm run build
```

构建产物输出在 `nextjs-version/out/`，上传其全部内容到 1Panel 静态站点根目录即可（根目录直接包含 `index.html`、`robots.txt`、`sitemap.xml`、`_next/`、`plugins/`、`docs/`、`schemas/`、`changelog/`、`download/`）。

---

## 可选环境变量（GitHub Variables 或本地构建）

- `NEXT_PUBLIC_SITE_URL`：站点域名，默认 `https://flow.boooom.cn`
- `NEXT_PUBLIC_OTA_BASE_URL`：安装包国内加速源，默认 `https://ota.flow.boooom.cn`
- `NEXT_PUBLIC_GITHUB_REPO`：主仓库，默认 `boooomkoko/BoomFlow`
- `NEXT_PUBLIC_GITHUB_MCP_REPO`：MCP 姐妹仓库，默认 `boooomkoko/boomflow-cadence-mcp`
- `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` / `NEXT_PUBLIC_BAIDU_SITE_VERIFICATION` / `NEXT_PUBLIC_BING_SITE_VERIFICATION`：站长平台验证码
