import type { Metadata } from 'next'
import { DocsShellClient } from '@/components/docs/docs-shell-client'
import { SITE_NAME, SITE_URL } from '@/lib/seo'
import { getDefaultDoc, getDocsManifest } from '@/lib/site-content'

export const metadata: Metadata = {
  title: '文档',
  description:
    'BoomFlow 官方文档：覆盖 Windows 安装与 Cadence SPB 16.6–25.1 桥接配置、本地 MCP 网关、插件 SDK v1、bfpm CLI、Cookbook 与插件投稿上架指南。',
  alternates: {
    canonical: '/docs/',
  },
  openGraph: {
    title: `文档 | ${SITE_NAME}`,
    description:
      'BoomFlow 官方使用文档、插件 SDK v1 与 AI 友好 llms.txt 契约索引。',
    url: `${SITE_URL}/docs/`,
    siteName: SITE_NAME,
    locale: 'zh_CN',
    type: 'website',
  },
}

export default function DocsIndexPage() {
  const manifest = getDocsManifest()
  const activeDoc = getDefaultDoc()

  return <DocsShellClient manifest={manifest} activeDoc={activeDoc} />
}
