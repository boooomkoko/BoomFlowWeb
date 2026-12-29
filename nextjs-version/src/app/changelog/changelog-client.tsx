"use client"

import React, { useMemo, useState } from 'react'
import { ChevronDown, ChevronUp, ExternalLink, Search, X } from 'lucide-react'

import { LandingFooter } from '@/app/landing/components/footer'
import { LandingThemeCustomizer } from '@/app/landing/components/landing-theme-customizer'
import { LandingNavbar } from '@/app/landing/components/navbar'
import { MarkdownContent } from '@/components/plugins/markdown-content'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { GITHUB_RELEASES_URL } from '@/lib/github-release'
import type { ReleaseEntry, ReleasesManifest } from '@/lib/site-content'
import { cn } from '@/lib/utils'

const DEFAULT_EXPANDED_COUNT = 5

function formatShortDate(dateStr: string): string {
  if (!dateStr) return ''
  const parts = dateStr.split('-')
  if (parts.length === 3) {
    return `${parts[1]}-${parts[2]}`
  }
  return dateStr
}

export function ChangelogClient({ manifest }: { manifest: ReleasesManifest }) {
  const [themeCustomizerOpen, setThemeCustomizerOpen] = useState(false)
  const [seriesFilter, setSeriesFilter] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedTags, setExpandedTags] = useState<Record<string, boolean>>({})
  const [expandAll, setExpandAll] = useState(false)

  const filteredReleases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return manifest.releases.filter((rel) => {
      if (seriesFilter !== 'all' && rel.series !== seriesFilter) return false
      if (!q) return true
      const hay = [rel.tag, rel.version, rel.date, rel.summary, ...rel.highlights, rel.body]
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })
  }, [manifest.releases, searchQuery, seriesFilter])

  const isReleaseExpanded = (rel: ReleaseEntry, index: number) => {
    if (expandAll) return true
    if (searchQuery.trim().length > 0) return true
    if (expandedTags[rel.tag] !== undefined) return expandedTags[rel.tag]
    return index < DEFAULT_EXPANDED_COUNT
  }

  const toggleRelease = (tag: string, currentlyExpanded: boolean) => {
    setExpandedTags((prev) => ({ ...prev, [tag]: !currentlyExpanded }))
  }

  const jumpToRelease = (tag: string) => {
    setExpandedTags((prev) => ({ ...prev, [tag]: true }))
    requestAnimationFrame(() => {
      const el = document.getElementById(tag)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    })
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <LandingNavbar onSettingsClick={() => setThemeCustomizerOpen(true)} />

      <main className="flex-1">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          {/* Clean Monochrome Header */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="text-3xl sm:text-[34px] font-bold tracking-tight text-foreground">
                更新日志
              </h1>
              <span className="text-sm text-muted-foreground">
                共 {manifest.totalCount} 个发行版本 · 最新 {manifest.latestTag}
              </span>
            </div>
            <p className="text-[15px] text-muted-foreground max-w-2xl">
              记录 BoomFlow 从立创一键建库、Gerber V2 工艺图、封装库工作台到开放插件体系与 2.5D DC IR 仿真的每次版本演进。
            </p>
          </div>

          {/* Filter & Search Bar */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border/70 pb-6">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSeriesFilter('all')}
                className={cn(
                  'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors cursor-pointer',
                  seriesFilter === 'all'
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground'
                )}
              >
                <span>全部</span>
                <span className={cn('font-mono text-[11px]', seriesFilter === 'all' ? 'opacity-80' : 'opacity-65')}>
                  {manifest.totalCount}
                </span>
              </button>
              {manifest.series.map((s) => {
                const active = seriesFilter === s.name
                return (
                  <button
                    key={s.name}
                    type="button"
                    onClick={() => setSeriesFilter(s.name)}
                    className={cn(
                      'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors cursor-pointer',
                      active
                        ? 'border-foreground bg-foreground text-background'
                        : 'border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground'
                    )}
                  >
                    <span className="font-mono">{s.name}</span>
                    <span className={cn('font-mono text-[11px]', active ? 'opacity-80' : 'opacity-65')}>
                      {s.count}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative w-full sm:w-[250px]">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜索版本、工具或修复..."
                  className="h-9 pl-9 pr-8 text-sm"
                  aria-label="搜索更新日志"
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

              <Button size="sm" variant="outline" className="h-9 gap-1.5 cursor-pointer" asChild>
                <a href={GITHUB_RELEASES_URL} target="_blank" rel="noopener noreferrer">
                  <span>GitHub Releases</span>
                  <ExternalLink className="size-3.5 text-muted-foreground" />
                </a>
              </Button>
            </div>
          </div>

          {/* Main 2-column Timeline */}
          {filteredReleases.length === 0 ? (
            <div className="mt-10 rounded-xl border border-dashed border-border p-12 text-center">
              <p className="text-sm font-medium text-foreground">没有找到匹配的版本记录</p>
              <p className="mt-1 text-xs text-muted-foreground">
                尝试更换搜索关键词或切换版本系列筛选。
              </p>
              <Button
                size="sm"
                variant="outline"
                className="mt-4 cursor-pointer"
                onClick={() => {
                  setSearchQuery('')
                  setSeriesFilter('all')
                }}
              >
                重置筛选
              </Button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[190px_minmax(0,1fr)]">
              {/* Left Sticky Version Index */}
              <aside className="hidden lg:block">
                <div className="sticky top-24 max-h-[calc(100vh-7.5rem)] overflow-y-auto pr-2">
                  <div className="mb-2.5 flex items-center justify-between px-2">
                    <span className="text-xs font-medium text-muted-foreground">版本目录</span>
                    <button
                      type="button"
                      onClick={() => setExpandAll((v) => !v)}
                      className="text-[11px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                    >
                      {expandAll ? '收起历史' : '展开全部'}
                    </button>
                  </div>
                  <nav className="space-y-0.5" aria-label="版本快速跳转">
                    {filteredReleases.map((rel) => (
                      <button
                        key={rel.tag}
                        type="button"
                        onClick={() => jumpToRelease(rel.tag)}
                        className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs transition-colors hover:bg-muted/70 cursor-pointer group"
                      >
                        <span
                          className={cn(
                            'font-mono',
                            rel.isLatest || rel.isMinorMilestone
                              ? 'font-semibold text-foreground'
                              : 'text-muted-foreground group-hover:text-foreground'
                          )}
                        >
                          {rel.tag}
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground/75">
                          {formatShortDate(rel.date)}
                        </span>
                      </button>
                    ))}
                  </nav>
                </div>
              </aside>

              {/* Right Chronological Release Stream */}
              <div className="min-w-0 divide-y divide-border/70">
                {filteredReleases.map((rel, index) => {
                  const expanded = isReleaseExpanded(rel, index)
                  return (
                    <article
                      key={rel.tag}
                      id={rel.tag}
                      className={cn('scroll-mt-24', index === 0 ? 'pb-10' : 'py-10')}
                    >
                      {/* Release Header Row */}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <a
                            href={`#${rel.tag}`}
                            className="inline-flex items-center rounded-md border border-border bg-muted/60 px-2.5 py-1 font-mono text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                          >
                            {rel.tag}
                          </a>
                          {rel.isLatest ? (
                            <Badge variant="default" className="h-6 rounded-md px-2 text-[11px] font-medium">
                              最新
                            </Badge>
                          ) : rel.isMinorMilestone ? (
                            <Badge variant="secondary" className="h-6 rounded-md px-2 text-[11px] font-medium">
                              代际更新
                            </Badge>
                          ) : null}
                          <time
                            dateTime={rel.date}
                            className="font-mono text-xs text-muted-foreground"
                          >
                            {rel.date}
                          </time>
                        </div>

                        <div className="flex items-center gap-2">
                          <a
                            href={rel.githubReleaseUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          >
                            <span>Release</span>
                            <ExternalLink className="size-3" />
                          </a>
                          <button
                            type="button"
                            onClick={() => toggleRelease(rel.tag, expanded)}
                            className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                          >
                            {expanded ? (
                              <>
                                <span>收起</span>
                                <ChevronUp className="size-3.5" />
                              </>
                            ) : (
                              <>
                                <span>展开全文</span>
                                <ChevronDown className="size-3.5" />
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Collapsed Summary Preview vs Full Rendered Markdown */}
                      {expanded ? (
                        <div className="mt-5">
                          <MarkdownContent
                            content={rel.body}
                            skipLeadingH1={false}
                            stripHeadingEmoji
                          />
                        </div>
                      ) : (
                        <div className="mt-4 space-y-3">
                          {rel.summary ? (
                            <p className="text-[14px] leading-relaxed text-muted-foreground">
                              {rel.summary}
                            </p>
                          ) : null}
                          {rel.highlights.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                              {rel.highlights.map((topic) => (
                                <span
                                  key={topic}
                                  className="inline-flex items-center rounded-md border border-border/70 bg-muted/40 px-2 py-0.5 text-xs text-muted-foreground"
                                >
                                  {topic}
                                </span>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </main>

      <LandingFooter />
      <LandingThemeCustomizer open={themeCustomizerOpen} onOpenChange={setThemeCustomizerOpen} />
    </div>
  )
}
