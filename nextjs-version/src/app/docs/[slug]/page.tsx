import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { DocsShellClient } from '@/components/docs/docs-shell-client'
import { SITE_NAME, SITE_URL } from '@/lib/seo'
import { getAllDocPages, getDocBySlug, getDocsManifest } from '@/lib/site-content'

interface DocSlugPageProps {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return getAllDocPages().map((page) => ({ slug: page.slug }))
}

export async function generateMetadata({ params }: DocSlugPageProps): Promise<Metadata> {
  const { slug } = await params
  const doc = getDocBySlug(slug)
  if (!doc) {
    return { title: '文档未找到' }
  }
  const manifest = getDocsManifest()
  const canonicalPath = doc.slug === manifest.defaultSlug ? '/docs/' : `/docs/${doc.slug}/`

  return {
    title: `${doc.title} - 文档`,
    description: doc.description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${doc.title} | ${SITE_NAME} 文档`,
      description: doc.description,
      url: `${SITE_URL}${canonicalPath}`,
      siteName: SITE_NAME,
      locale: 'zh_CN',
      type: 'article',
    },
  }
}

export default async function DocSlugPage({ params }: DocSlugPageProps) {
  const { slug } = await params
  const doc = getDocBySlug(slug)
  if (!doc) {
    notFound()
  }
  const manifest = getDocsManifest()

  return <DocsShellClient manifest={manifest} activeDoc={doc} />
}
