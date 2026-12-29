import type { Metadata } from 'next'
import { SITE_NAME, SITE_URL } from '@/lib/seo'
import { getReleasesManifest } from '@/lib/site-content'
import { getPluginsCatalog } from '@/lib/plugins-catalog'
import { DownloadClient } from './download-client'

export const metadata: Metadata = {
  title: '下载',
  description:
    '免费下载 BoomFlow Windows 安装版（NSIS x64，国内服务器高速直连 + 双源 OTA 自动更新）与免安装便携版 ZIP，原生兼容 Cadence SPB 16.6 – 25.1。',
  alternates: {
    canonical: '/download/',
  },
  openGraph: {
    title: `下载 | ${SITE_NAME}`,
    description:
      '下载 BoomFlow Windows 桌面工作台（安装版 / 便携版）、插件市场工具链与 boomflow-cadence-mcp。',
    url: `${SITE_URL}/download/`,
    siteName: SITE_NAME,
    locale: 'zh_CN',
    type: 'website',
  },
}

export default function DownloadPage() {
  const releases = getReleasesManifest()
  const plugins = getPluginsCatalog()

  return (
    <DownloadClient
      fallbackTag={releases.latestTag}
      fallbackDate={releases.releases[0]?.date || ''}
      releaseCount={releases.totalCount}
      pluginCount={plugins.pluginCount}
    />
  )
}
