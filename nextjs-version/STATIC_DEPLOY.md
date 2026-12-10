# 静态部署说明

本项目已配置为 Next.js 静态导出，适合上传到 1Panel 的静态网站目录。

## 本地构建

```bash
pnpm install
pnpm build
```

构建完成后会生成：

```text
out/
```

## 1Panel 部署

1. 在 1Panel 创建静态网站。
2. 将本地 `out/` 目录内的所有文件上传到网站根目录。
3. 网站根目录最终应直接包含 `index.html`、`robots.txt`、`sitemap.xml`、`_next/` 等文件和目录。

## SEO 与环境变量配置

构建产物默认按 `https://flow.boooom.cn` 生成 `canonical`、`sitemap.xml`、`robots.txt` 与结构化数据（JSON-LD）。如部署到其他域名或需要配置搜索引擎站长平台验证标签，可在构建前设置以下环境变量：

- `NEXT_PUBLIC_SITE_URL=https://your-domain.example.com`（覆盖默认站点域名）
- `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=...`（Google Search Console HTML 验证码）
- `NEXT_PUBLIC_BAIDU_SITE_VERIFICATION=...`（百度搜索资源平台 HTML 验证码）
- `NEXT_PUBLIC_BING_SITE_VERIFICATION=...`（Bing Webmaster Tools HTML 验证码）

## 注意事项

- 不需要在服务器上运行 Node.js、pnpm 或 Docker。
- `/landing/` 和 `/home/` 是静态兼容跳转页，会在浏览器端跳转。
- 主程序下载按钮默认优先请求自建 OTA 服务器（`https://ota.flow.boooom.cn/api/public/releases/latest?channel=stable&platform=windows&arch=x86_64`），并拼接 `https://ota.flow.boooom.cn/ota/stable/windows/x86_64/<filename>` 直链；若 OTA 接口超时（6 秒）、不可达、缺少 CORS 响应头或未包含 Windows 安装包，会自动降级到 GitHub Releases（`boooomkoko/BoomFlow`，依次尝试 `api.github.com`、`ungh.cc`，最终兜底跳转 `https://github.com/boooomkoko/BoomFlow/releases/latest`）。
- 下载卡片下方同时保留「GitHub 备选下载」入口；`boomflow-cadence-mcp` 姐妹项目保持从 GitHub Releases 读取。
- 可用以下命令确认 OTA 公开接口已正确返回 `Access-Control-Allow-Origin`：

```bash
curl -i "https://ota.flow.boooom.cn/api/public/releases/latest?channel=stable&platform=windows&arch=x86_64" \
  -H "Origin: https://flow.boooom.cn"
```

- 如需覆盖默认下载源，可在构建前设置 `NEXT_PUBLIC_OTA_BASE_URL=https://your-ota-domain.example.com` 或 `NEXT_PUBLIC_GITHUB_REPO=your-org/BoomFlow`。
