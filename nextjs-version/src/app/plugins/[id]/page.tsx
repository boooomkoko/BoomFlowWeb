import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  getAllPlugins,
  getPluginById,
  getPluginsByPublisher,
  pluginSummary,
  pluginTitle,
} from '@/lib/plugins-catalog'
import { SITE_NAME, SITE_URL } from '@/lib/seo'
import { PluginDetailClient } from './plugin-detail-client'

export function generateStaticParams() {
  return getAllPlugins().map((plugin) => ({
    id: plugin.id,
  }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const plugin = getPluginById(id)
  if (!plugin) {
    return { title: '插件未找到' }
  }
  const title = pluginTitle(plugin)
  const desc = pluginSummary(plugin)

  return {
    title: `${title} - 插件市场`,
    description: desc,
    alternates: {
      canonical: `/plugins/${plugin.id}/`,
    },
    openGraph: {
      title: `${title} | ${SITE_NAME} 插件市场`,
      description: desc,
      url: `${SITE_URL}/plugins/${plugin.id}/`,
      siteName: SITE_NAME,
      locale: 'zh_CN',
      type: 'article',
      images: [
        {
          url: plugin.coverUrl,
          width: 640,
          height: 380,
          alt: title,
        },
      ],
    },
  }
}

export default async function PluginDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const plugin = getPluginById(id)
  if (!plugin) {
    notFound()
  }
  const authorPluginCount = getPluginsByPublisher(plugin.publisher).length

  return <PluginDetailClient plugin={plugin} authorPluginCount={authorPluginCount} />
}
