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
3. 网站根目录最终应直接包含 `index.html`、`_next/`、`dashboard/` 等文件和目录。

## 注意事项

- 不需要在服务器上运行 Node.js、pnpm 或 Docker。
- `/landing/` 和 `/home/` 是静态兼容跳转页，会在浏览器端跳转。
- 下载按钮默认直连 GitHub Releases（`HappyZK/BoomFlow`），自动读取最新发行版版本号、安装包大小与 Windows `.exe` 直链；即使在 GitHub API 触发限流时，也会安全降级到 `https://github.com/HappyZK/BoomFlow/releases/latest`，不会出现死链。
- 如果 Fork 仓库部署到自己的站点，可在构建前设置 `NEXT_PUBLIC_GITHUB_REPO=your-org/BoomFlow`。
