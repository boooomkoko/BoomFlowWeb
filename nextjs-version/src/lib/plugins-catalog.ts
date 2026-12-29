import rawCatalog from '@/data/plugins-catalog.generated.json'
import { PROJECT_REPO_URL } from '@/lib/seo'

export interface PluginLocalizedText {
  zh?: string
  en?: string
}

export interface PluginEnginesSpec {
  boomflow?: string
  pluginApi?: number
  allegro?: string | null
  capture?: string | null
}

export interface PluginScorecardCheck {
  id: string
  title: string
  summary: string
}

export interface PluginScorecardCapability {
  id: string
  label: string
  detail: string
  level: 'standard' | 'elevated'
}

export interface PluginScorecard {
  healthScore: number
  healthLabel: string
  reviewStatus: string
  reviewLabel: string
  reviewScore: number
  passed: PluginScorecardCheck[]
  capabilities: PluginScorecardCapability[]
}

export interface PluginReleaseItem {
  version: string
  publishedAt: string
  sizeBytes: number
  downloadSha256: string
  downloadUrl: string
  notes: string
}

export interface PluginCommandMeta {
  id: string
  host: string
  runtime: string
  execution: string
  operations: string[]
}

export interface PluginHookMeta {
  event: string
  command: string
}

export interface StaticPluginRecord {
  id: string
  publisher: string
  publisherId: string
  version: string
  displayName: PluginLocalizedText
  description: PluginLocalizedText
  category: string
  slot: string | null
  hosts: string[]
  runtimes: string[]
  trustTier: string
  riskLevel: string
  isOpaque: boolean
  license: string
  repository?: string
  engines: PluginEnginesSpec
  requiresCapabilities: string[]
  permissions: string[]
  downloadUrl: string
  publicDownloadUrl: string
  fallbackUrls: string[]
  downloadSha256: string
  sizeBytes: number
  qualityScore: number
  tags: string[]
  featured: boolean
  order: number
  coverUrl: string
  screenshots: string[]
  sourceRepoUrl: string
  readme: string
  changelog: string
  commands: PluginCommandMeta[]
  hooks: PluginHookMeta[]
  publishedAt: string
  updatedAt: string
  scorecard: PluginScorecard
  releases: PluginReleaseItem[]
}

export interface StaticPluginsCatalog {
  schemaVersion: number
  serial: number
  issuedAtMs: number
  expiresAtMs: number
  authorCount: number
  pluginCount: number
  revocationCount: number
  plugins: StaticPluginRecord[]
}

export const PLUGIN_SUBMIT_URL = `${PROJECT_REPO_URL}/issues/new?template=submit-plugin.yml`
export const PLUGIN_REPORT_URL = `${PROJECT_REPO_URL}/issues/new?labels=plugin-report&title=%5BPlugin%20Report%5D%3A%20`
export const PLUGIN_DOCS_URL = '/docs/plugin-sdk/'
export const PLUGIN_COOKBOOK_URL = '/docs/plugin-cookbook/'

const catalogData = rawCatalog as unknown as StaticPluginsCatalog

export function getPluginsCatalog(): StaticPluginsCatalog {
  return catalogData
}

export function getAllPlugins(): StaticPluginRecord[] {
  return catalogData.plugins
}

export function getFeaturedPlugins(): StaticPluginRecord[] {
  return catalogData.plugins.filter((p) => p.featured)
}

export function getPluginById(id: string): StaticPluginRecord | undefined {
  const decoded = decodeURIComponent(id)
  return catalogData.plugins.find((p) => p.id === decoded)
}

export function getPluginsByPublisher(publisher: string): StaticPluginRecord[] {
  return catalogData.plugins.filter((p) => p.publisher === publisher)
}

export function pluginTitle(plugin: StaticPluginRecord): string {
  return plugin.displayName?.zh || plugin.displayName?.en || plugin.id
}

export function pluginSummary(plugin: StaticPluginRecord): string {
  return plugin.description?.zh || plugin.description?.en || ''
}

export function formatPluginBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function categoryLabel(category: string): string {
  switch (category) {
    case 'asset':
      return '数据资产'
    case 'managed':
      return '受控沙箱'
    case 'script':
      return '原生脚本'
    case 'webui':
      return 'WebUI'
    default:
      return category
  }
}

export function slotLabel(slot: string | null): string {
  switch (slot) {
    case 'colorTheme':
      return 'PCB 配色'
    case 'envShortcuts':
      return 'ENV 快捷键'
    case 'fabPreset':
      return 'Gerber 板厂预设'
    case 'qaProfile':
      return 'Design QA 规则'
    case 'bomTemplate':
      return 'BOM 映射模板'
    default:
      return slot || ''
  }
}

export function trustTierLabel(tier: string): string {
  switch (tier) {
    case 'official':
      return '官方'
    case 'verified':
      return '认证'
    case 'community':
      return '社区'
    case 'private':
      return '私有'
    default:
      return '本地'
  }
}

export function runtimeLabel(plugin: StaticPluginRecord): string {
  if (plugin.category === 'asset') return '零代码 JSON 资产'
  if (plugin.category === 'webui') return '隔离 WebUI + QuickJS-ng'
  if (plugin.runtimes.includes('skill')) return 'Allegro 原生 SKILL'
  if (plugin.runtimes.includes('tcl')) return 'OrCAD Capture Tcl'
  if (plugin.runtimes.includes('quickjs')) return 'QuickJS-ng 受控沙箱'
  return plugin.runtimes.join(', ') || 'BoomFlow'
}

export function hostsSummary(hosts: string[]): string {
  const hasAllegro = hosts.includes('allegro')
  const hasCapture = hosts.includes('capture')
  if (hasAllegro && hasCapture) return 'Allegro · Capture'
  if (hasAllegro) return 'Allegro PCB'
  if (hasCapture) return 'OrCAD Capture'
  return 'BoomFlow 桌面端'
}

export function isMostlyEnglish(markdown: string): boolean {
  const trimmed = markdown.trim()
  if (!trimmed) return false
  const cjk = (trimmed.match(/[\u4e00-\u9fff]/g) || []).length
  return cjk < 12
}
