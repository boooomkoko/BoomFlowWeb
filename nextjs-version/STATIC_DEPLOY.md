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
- 首页 Hero、下载专区与底部 CTA 同时展示三个下载按钮：**国内服务器下载**（自建 OTA `https://ota.flow.boooom.cn/api/public/releases/latest?channel=stable&platform=windows&arch=x86_64` 直连安装包，超时 6 秒或不可达时自动降级到 GitHub）、**GitHub 下载**（GitHub Releases 安装包直链）与**便携版下载**（GitHub Releases `*-portable.zip` 免安装便携版直链，未命中时跳转对应 Release 页面）；数据层并行拉取自建 OTA 与 GitHub Releases（依次尝试 `api.github.com`、`ungh.cc`），互不阻塞。
- `boomflow-cadence-mcp` 姐妹项目保持从 GitHub Releases 读取。
- 联系我们区块的微信用户交流群二维码仅在滚动接近 `#contact` 时从自建后端获取（`https://ota.flow.boooom.cn/api/public/community/wechat-group` 与带哈希版本的 `/api/public/community/wechat-group/image?v=<hash>`，图片自带 7 天 HTTP 强缓存），每 7 天在后端 `/admin` 的「微信群码」页面重新上传即可自动生效，无需重新构建或上传静态网站。
- 可用以下命令确认 OTA 公开接口已正确返回 `Access-Control-Allow-Origin`：

```bash
curl -i "https://ota.flow.boooom.cn/api/public/releases/latest?channel=stable&platform=windows&arch=x86_64" \
  -H "Origin: https://flow.boooom.cn"
```

- 如需覆盖默认下载源，可在构建前设置 `NEXT_PUBLIC_OTA_BASE_URL=https://your-ota-domain.example.com` 或 `NEXT_PUBLIC_GITHUB_REPO=your-org/BoomFlow`。
