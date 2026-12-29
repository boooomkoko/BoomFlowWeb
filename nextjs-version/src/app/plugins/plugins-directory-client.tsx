"use client"

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ChevronRight,
  Download,
  Search,
  Terminal,
  X,
} from 'lucide-react'

import { LandingFooter } from '@/app/landing/components/footer'
import { LandingThemeCustomizer } from '@/app/landing/components/landing-theme-customizer'
import { LandingNavbar } from '@/app/landing/components/navbar'
import { PluginIcon } from '@/components/plugins/plugin-icon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  categoryLabel,
  formatPluginBytes,
  hostsSummary,
  PLUGIN_DOCS_URL,
  PLUGIN_SUBMIT_URL,
  pluginSummary,
  pluginTitle,
  slotLabel,
  type StaticPluginRecord,
  type StaticPluginsCatalog,
} from '@/lib/plugins-catalog'
import { cn } from '@/lib/utils'

type CategoryFilter = 'all' | 'asset' | 'managed' | 'script' | 'webui'

const CATEGORY_TABS: { value: CategoryFilter; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'asset', label: '数据资产' },
  { value: 'managed', label: '受控沙箱' },
  { value: 'script', label: '原生脚本' },
  { value: 'webui', label: 'WebUI' },
]

function PluginCard({ plugin }: { plugin: StaticPluginRecord }) {
  const title = pluginTitle(plugin)
  const desc = pluginSummary(plugin)

  return (
    <Link
      href={`/plugins/${plugin.id}/`}
      className="group flex flex-col focus-visible:outline-none"
    >
      {/* Clean 16:10 product UI preview frame (no floating overlays) */}
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border/80 bg-muted/30 transition-all duration-200 group-hover:border-foreground/25 group-hover:shadow-sm">
        <img
          src={plugin.coverUrl}
          alt={title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.015]"
        />
      </div>

      {/* Card body (restrained monochrome Paseo hierarchy) */}
      <div className="mt-3 flex flex-1 flex-col gap-1.5 px-0.5">
        <div className="flex items-center gap-2 min-w-0">
          <PluginIcon id={plugin.id} category={plugin.category} slot={plugin.slot} size="sm" />
          <h3 className="truncate text-[14.5px] font-semibold tracking-tight text-foreground transition-colors group-hover:text-foreground/80">
            {title}
          </h3>
        </div>

        <p className="line-clamp-2 min-h-[2.6rem] text-[13px] leading-relaxed text-muted-foreground">
          {desc}
        </p>

        <div className="mt-auto flex items-center gap-1.5 pt-1 text-xs text-muted-foreground">
          <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-border/80 bg-muted text-[10px] font-semibold uppercase text-foreground/80">
            {plugin.publisher.slice(0, 1)}
          </span>
          <span className="truncate">{plugin.publisher}</span>
          <span aria-hidden="true" className="opacity-40">
            ·
          </span>
          <span className="truncate">{categoryLabel(plugin.category)}</span>
          <span aria-hidden="true" className="opacity-40">
            ·
          </span>
          <span className="shrink-0 font-mono text-[11px]">
            {formatPluginBytes(plugin.sizeBytes)}
          </span>
        </div>
      </div>
    </Link>
  )
}

export function PluginsDirectoryClient({ catalog }: { catalog: StaticPluginsCatalog }) {
  const [themeCustomizerOpen, setThemeCustomizerOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [authorFilter, setAuthorFilter] = useState('')
  const [showAllMode, setShowAllMode] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    const author = params.get('author')?.trim() || ''
    const q = params.get('q')?.trim() || ''
    const cat = params.get('category')?.trim() || ''
    if (author) setAuthorFilter(author)
    if (q) setSearchQuery(q)
    if (cat === 'asset' || cat === 'managed' || cat === 'script' || cat === 'webui') {
      setCategory(cat)
    }
  }, [])

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      all: catalog.plugins.length,
      asset: 0,
      managed: 0,
      script: 0,
      webui: 0,
    }
    for (const p of catalog.plugins) {
      if (p.category === 'asset' || p.category === 'managed' || p.category === 'script' || p.category === 'webui') {
        counts[p.category] += 1
      }
    }
    return counts
  }, [catalog.plugins])

  const isFiltered =
    searchQuery.trim().length > 0 || category !== 'all' || authorFilter.length > 0 || showAllMode

  const filteredPlugins = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return catalog.plugins.filter((p) => {
      if (category !== 'all' && p.category !== category) return false
      if (authorFilter && p.publisher.toLowerCase() !== authorFilter.toLowerCase()) return false
      if (!q) return true
      const hay = [
        p.id,
        p.publisher,
        p.displayName?.zh || '',
        p.displayName?.en || '',
        p.description?.zh || '',
        p.description?.en || '',
        p.slot || '',
        slotLabel(p.slot),
        categoryLabel(p.category),
        ...p.tags,
        ...p.hosts,
        ...p.runtimes,
      ]
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })
  }, [authorFilter, catalog.plugins, category, searchQuery])

  const featuredPlugins = useMemo(
    () => catalog.plugins.filter((p) => p.featured),
    [catalog.plugins]
  )

  const latestPlugins = useMemo(
    () => catalog.plugins.filter((p) => !p.featured),
    [catalog.plugins]
  )

  const clearAllFilters = () => {
    setSearchQuery('')
    setCategory('all')
    setAuthorFilter('')
    setShowAllMode(false)
    if (typeof window !== 'undefined' && window.location.search) {
      window.history.replaceState(null, '', window.location.pathname)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <LandingNavbar onSettingsClick={() => setThemeCustomizerOpen(true)} />

      <main className="flex-1">
        <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          {/* Paseo-style Directory Header */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="text-3xl sm:text-[34px] font-bold tracking-tight text-foreground">
                插件
              </h1>
              <span className="text-sm text-muted-foreground">
                {catalog.authorCount} 位作者，共 {catalog.pluginCount} 个插件
              </span>
            </div>
            <p className="text-[15px] text-muted-foreground max-w-2xl">
              浏览官方与社区插件，为 BoomFlow 添加 Cadence Allegro PCB 与 OrCAD Capture 新能力。
            </p>
          </div>

          {/* Primary Actions + Search Bar (Paseo exact horizontal rhythm) */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <Button size="sm" className="h-9 px-4 cursor-pointer" asChild>
                <a href={PLUGIN_SUBMIT_URL} target="_blank" rel="noopener noreferrer">
                  <span>提交插件</span>
                </a>
              </Button>
              <Button size="sm" variant="outline" className="h-9 px-4 cursor-pointer" asChild>
                <Link href={PLUGIN_DOCS_URL}>
                  <span>阅读文档</span>
                </Link>
              </Button>
              <Button size="sm" variant="ghost" className="h-9 px-3 text-muted-foreground hover:text-foreground gap-1.5" asChild>
                <a href="/plugins/index.json" target="_blank" rel="noopener noreferrer">
                  <Download className="size-3.5" />
                  <span className="font-mono text-xs">index.json</span>
                </a>
              </Button>
            </div>

            <div className="relative w-full sm:w-[290px]">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索插件..."
                className="h-9 pl-9 pr-8 text-sm"
                aria-label="搜索插件"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  aria-label="清空搜索"
                >
                  <X className="size-3.5" />
                </button>
              ) : null}
            </div>
          </div>

          {/* Category pills + active author chip */}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.value && !showAllMode
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => {
                    setCategory(tab.value)
                    setShowAllMode(false)
                  }}
                  className={cn(
                    'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors cursor-pointer',
                    active
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground'
                  )}
                >
                  <span>{tab.label}</span>
                  <span className={cn('font-mono text-[11px]', active ? 'opacity-80' : 'opacity-65')}>
                    {categoryCounts[tab.value]}
                  </span>
                </button>
              )
            })}

            {authorFilter ? (
              <Badge variant="secondary" className="h-8 gap-1.5 rounded-full px-3 text-xs font-normal">
                <span>作者：{authorFilter}</span>
                <button
                  type="button"
                  onClick={() => setAuthorFilter('')}
                  className="hover:text-foreground cursor-pointer"
                  aria-label="移除作者筛选"
                >
                  <X className="size-3" />
                </button>
              </Badge>
            ) : null}
          </div>

          {/* Filtered / All Results View */}
          {isFiltered ? (
            <section className="mt-10">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold tracking-tight text-foreground">
                    {authorFilter
                      ? `${authorFilter} 的全部插件`
                      : searchQuery.trim()
                        ? `搜索结果（${filteredPlugins.length}）`
                        : category !== 'all'
                          ? `${categoryLabel(category)}（${filteredPlugins.length}）`
                          : `全部插件（${filteredPlugins.length}）`}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <span>{featuredPlugins.length > 0 ? '返回精选视图' : '清空筛选'}</span>
                </button>
              </div>

              {filteredPlugins.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border py-16 text-center">
                  <p className="text-sm font-medium text-foreground">未找到匹配的插件</p>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    试试搜索「泪滴」「BOM」「配色」「差分对」或「Allegro」，或者直接提交一个新插件。
                  </p>
                  <div className="mt-5 flex items-center justify-center gap-2.5">
                    <Button size="sm" variant="outline" onClick={clearAllFilters} className="cursor-pointer">
                      重置筛选
                    </Button>
                    <Button size="sm" asChild className="cursor-pointer">
                      <a href={PLUGIN_SUBMIT_URL} target="_blank" rel="noopener noreferrer">
                        提交新插件
                      </a>
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
                  {filteredPlugins.map((plugin) => (
                    <PluginCard key={plugin.id} plugin={plugin} />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <div className="mt-10 space-y-12">
              {/* Section 1: 精选 */}
              {featuredPlugins.length > 0 ? (
                <section>
                  <div className="mb-5 flex items-end justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-semibold tracking-tight text-foreground">精选</h2>
                      <p className="mt-0.5 text-xs text-muted-foreground">人工挑选的代表性官方示范插件</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAllMode(true)}
                      className="inline-flex items-center gap-0.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
                    >
                      <span>查看全部</span>
                      <ChevronRight className="size-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
                    {featuredPlugins.map((plugin) => (
                      <PluginCard key={plugin.id} plugin={plugin} />
                    ))}
                  </div>
                </section>
              ) : null}

              {/* Section 2: 最新上架 */}
              <section>
                <div className="mb-5 flex items-end justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold tracking-tight text-foreground">最新上架</h2>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      全部通过 Manifest v1 静态安全扫描与 SHA-256 确定性校验
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAllMode(true)}
                    className="inline-flex items-center gap-0.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
                  >
                    <span>查看全部</span>
                    <ChevronRight className="size-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
                  {latestPlugins.map((plugin) => (
                    <PluginCard key={plugin.id} plugin={plugin} />
                  ))}
                </div>
              </section>

              {/* Compact Developer Banner */}
              <section className="rounded-xl border border-border bg-muted/30 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Terminal className="size-3.5 text-foreground" />
                    <span>开放插件 SDK · bfpm CLI</span>
                  </div>
                  <h3 className="text-base font-semibold tracking-tight text-foreground">
                    为你的 Allegro / Capture 工作流开发并分享插件
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
                    配套 <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">llms.txt</code>、
                    <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">bfpm</code> CLI 与{' '}
                    <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">@boomflow/sdk</code>。
                    无需单独注册账号，通过 GitHub 表单即可提交审核上架。
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <Button size="sm" asChild className="cursor-pointer">
                    <a href={PLUGIN_SUBMIT_URL} target="_blank" rel="noopener noreferrer">
                      提交你的插件
                    </a>
                  </Button>
                  <Button size="sm" variant="outline" asChild className="cursor-pointer">
                    <Link href={PLUGIN_DOCS_URL}>查看 AI SDK 文档</Link>
                  </Button>
                </div>
              </section>
            </div>
          )}
        </div>
      </main>

      <LandingFooter />
      <LandingThemeCustomizer open={themeCustomizerOpen} onOpenChange={setThemeCustomizerOpen} />
    </div>
  )
}
