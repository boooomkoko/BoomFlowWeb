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
- 下载按钮默认请求 `https://ota.flow.boooom.cn` 的公开接口。
- OTA 后端需要部署包含 `0c49a929bc704e58b859c66ea04b44b18cf75b45` 的版本，否则浏览器会因为缺少 CORS 响应头拦截版本查询。
- 重建/重启 OTA 后端后，用下面命令确认 `Access-Control-Allow-Origin` 已返回：

```bash
curl -i "https://ota.flow.boooom.cn/api/public/releases/latest?channel=stable&platform=windows&arch=x86_64" \
  -H "Origin: https://flow.boooom.cn"
```

- 如果需要覆盖 OTA 域名，可在构建前设置 `NEXT_PUBLIC_OTA_BASE_URL=https://your-ota-domain.example.com`。
