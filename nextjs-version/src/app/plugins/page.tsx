import type { Metadata } from 'next'
import { getPluginsCatalog } from '@/lib/plugins-catalog'
import { SITE_NAME, SITE_URL } from '@/lib/seo'
import { PluginsDirectoryClient } from './plugins-directory-client'

export const metadata: Metadata = {
  title: '插件市场',
  description:
    '浏览官方与社区插件，为 BoomFlow 添加 Cadence Allegro PCB 与 OrCAD Capture 扩展能力：数据资产预设、QuickJS-ng 受控沙箱工具、原生 SKILL/Tcl 与隔离 WebUI 工作台。',
  alternates: {
    canonical: '/plugins/',
  },
  openGraph: {
    title: `插件市场 | ${SITE_NAME}`,
    description:
      '浏览 BoomFlow 官方与社区 EDA 插件：AD 经典配色、快捷键、嘉立创 HDI 预设、泪滴助手、走线长度报告与 BOM 网表差异工作台。',
    url: `${SITE_URL}/plugins/`,
    siteName: SITE_NAME,
    locale: 'zh_CN',
    type: 'website',
  },
}

export default function PluginsDirectoryPage() {
  const catalog = getPluginsCatalog()

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'BoomFlow 插件市场',
    description:
      'BoomFlow 官方与社区 Cadence Allegro / OrCAD Capture 插件广场，支持静态 JSON 目录分发与一键离线安装。',
    url: `${SITE_URL}/plugins/`,
    numberOfItems: catalog.pluginCount,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: catalog.plugins.map((plugin, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: plugin.displayName?.zh || plugin.id,
        url: `${SITE_URL}/plugins/${plugin.id}/`,
      })),
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
        }}
      />
      <PluginsDirectoryClient catalog={catalog} />
    </>
  )
}
