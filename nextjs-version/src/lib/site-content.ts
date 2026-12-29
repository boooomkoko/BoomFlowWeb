import rawReleases from '@/data/releases.generated.json'
import rawDocs from '@/data/docs.generated.json'

export interface ReleaseEntry {
  tag: string
  version: string
  series: string
  date: string
  isLatest: boolean
  isMinorMilestone: boolean
  summary: string
  highlights: string[]
  githubReleaseUrl: string
  sourceUrl: string
  body: string
}

export interface ReleaseSeriesCount {
  name: string
  count: number
}

export interface ReleasesManifest {
  generatedAt: string
  latestTag: string
  latestVersion: string
  totalCount: number
  series: ReleaseSeriesCount[]
  releases: ReleaseEntry[]
}

export interface DocHeading {
  level: number
  id: string
  text: string
}

export interface DocGroup {
  id: string
  label: string
}

export interface DocPageRecord {
  slug: string
  group: string
  title: string
  shortTitle: string
  description: string
  sourceUrl: string
  rawUrl: string | null
  headings: DocHeading[]
  body: string
}

export interface DocSchemaLink {
  label: string
  href: string
}

export interface DocsManifest {
  generatedAt: string
  defaultSlug: string
  groups: DocGroup[]
  pages: DocPageRecord[]
  schemas: DocSchemaLink[]
}

const releasesData = rawReleases as unknown as ReleasesManifest
const docsData = rawDocs as unknown as DocsManifest

export function getReleasesManifest(): ReleasesManifest {
  return releasesData
}

export function getAllReleases(): ReleaseEntry[] {
  return releasesData.releases
}

export function getDocsManifest(): DocsManifest {
  return docsData
}

export function getAllDocPages(): DocPageRecord[] {
  return docsData.pages
}

export function getDocBySlug(slug: string): DocPageRecord | undefined {
  const clean = decodeURIComponent(slug).replace(/^\/+|\/+$/g, '')
  return docsData.pages.find((p) => p.slug === clean)
}

export function getDefaultDoc(): DocPageRecord {
  return getDocBySlug(docsData.defaultSlug) || docsData.pages[0]
}
