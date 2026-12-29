import type { MetadataRoute } from 'next'
import { getAllPlugins } from '@/lib/plugins-catalog'
import { SITE_URL } from '@/lib/seo'
import { getAllDocPages, getDocsManifest } from '@/lib/site-content'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  const docsManifest = getDocsManifest()

  const pluginEntries: MetadataRoute.Sitemap = getAllPlugins().map((plugin) => ({
    url: `${SITE_URL}/plugins/${plugin.id}/`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  const docEntries: MetadataRoute.Sitemap = getAllDocPages()
    .filter((doc) => doc.slug !== docsManifest.defaultSlug)
    .map((doc) => ({
      url: `${SITE_URL}/docs/${doc.slug}/`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    }))

  return [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/plugins/`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/docs/`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/changelog/`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/download/`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.95,
    },
    ...docEntries,
    ...pluginEntries,
  ]
}
