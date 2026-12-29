"use client"

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  FileCode2,
  FileText,
  Search,
  Terminal,
  X,
} from 'lucide-react'

import { LandingFooter } from '@/app/landing/components/footer'
import { LandingThemeCustomizer } from '@/app/landing/components/landing-theme-customizer'
import { LandingNavbar } from '@/app/landing/components/navbar'
import { MarkdownContent } from '@/components/plugins/markdown-content'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SITE_URL } from '@/lib/seo'
import type { DocPageRecord, DocsManifest } from '@/lib/site-content'
import { cn } from '@/lib/utils'

interface DocsShellClientProps {
  manifest: DocsManifest
  activeDoc: DocPageRecord
}

export function DocsShellClient({ manifest, activeDoc }: DocsShellClientProps) {
  const [themeCustomizerOpen, setThemeCustomizerOpen] = useState(false)
  const [filterText, setFilterText] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const groupMap = useMemo(() => {
    const m = new Map<string, string>()
    for (const g of manifest.groups) {
      m.set(g.id, g.label)
    }
    return m
  }, [manifest.groups])

  const activeGroupLabel = groupMap.get(activeDoc.group) || '文档'

  const filteredGroups = useMemo(() => {
    const q = filterText.trim().toLowerCase()
    return manifest.groups
      .map((group) => {
        const pages = manifest.pages.filter((page) => {
          if (page.group !== group.id) return false
          if (!q) return true
          return [page.title, page.shortTitle, page.description, page.slug]
            .join(' ')
            .toLowerCase()
            .includes(q)
        })
        return { ...group, pages }
      })
      .filter((g) => g.pages.length > 0)
  }, [filterText, manifest.groups, manifest.pages])

  const { prevDoc, nextDoc } = useMemo(() => {
    const idx = manifest.pages.findIndex((p) => p.slug === activeDoc.slug)
    return {
      prevDoc: idx > 0 ? manifest.pages[idx - 1] : null,
      nextDoc: idx >= 0 && idx < manifest.pages.length - 1 ? manifest.pages[idx + 1] : null,
    }
  }, [activeDoc.slug, manifest.pages])

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(null), 1600)
    } catch {
      // Ignore clipboard permission errors
    }
  }

  const docHref = (slug: string) =>
    slug === manifest.defaultSlug ? '/docs/' : `/docs/${slug}/`

  const sidebarNav = (
    <div className="space-y-6">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          placeholder="筛选文档..."
          className="h-8 pl-8 pr-7 text-xs"
          aria-label="筛选文档"
        />
        {filterText ? (
          <button
            type="button"
            onClick={() => setFilterText('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
            aria-label="清空筛选"
          >
            <X className="size-3" />
          </button>
        ) : null}
      </div>

      <nav className="space-y-5" aria-label="文档导航">
        {filteredGroups.map((group) => (
          <div key={group.id}>
            <div className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {group.label}
            </div>
            <ul className="space-y-0.5">
              {group.pages.map((page) => {
                const isActive = page.slug === activeDoc.slug
                return (
                  <li key={page.slug}>
                    <Link
                      href={docHref(page.slug)}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        'block rounded-lg px-2.5 py-1.5 text-[13.5px] transition-colors',
                        isActive
                          ? 'bg-muted font-medium text-foreground'
                          : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                      )}
                    >
                      {page.shortTitle}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Complete SDK Bundle & Agent Skill */}
      <div className="rounded-xl border border-border/80 bg-muted/30 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-foreground">
            完整插件 SDK v1
          </span>
          <button
            type="button"
            onClick={() => copyText('skill-url', `${SITE_URL}/docs/plugin-sdk/SKILL.md`)}
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
            title="复制 SKILL.md 完整入口地址"
          >
            {copiedKey === 'skill-url' ? (
              <>
                <Check className="size-3" />
                <span>已复制</span>
              </>
            ) : (
              <>
                <Copy className="size-3" />
                <span>SKILL.md</span>
              </>
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => copyText('skills-cmd', 'npx skills add boooomkoko/BoomFlow')}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-foreground px-3 py-1.5 text-xs font-medium text-background transition-opacity hover:opacity-90 cursor-pointer"
          title="复制安装命令：npx skills add boooomkoko/BoomFlow"
        >
          {copiedKey === 'skills-cmd' ? (
            <>
              <Check className="size-3.5" />
              <span>已复制 Skill 安装命令</span>
            </>
          ) : (
            <>
              <Terminal className="size-3.5" />
              <span>复制 Skill 安装命令</span>
            </>
          )}
        </button>

        <ul className="space-y-1 text-xs">
          <li>
            <a
              href="/docs/plugin-sdk/SKILL.md"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-md px-1.5 py-1 text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-colors"
            >
              <span className="inline-flex items-center gap-1.5 font-mono">
                <FileText className="size-3.5" />
                SKILL.md
              </span>
              <ExternalLink className="size-3 opacity-60" />
            </a>
          </li>
          <li>
            <a
              href="/docs/plugin-sdk/llms.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-md px-1.5 py-1 text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-colors"
            >
              <span className="inline-flex items-center gap-1.5 font-mono">
                <FileText className="size-3.5" />
                llms.txt
              </span>
              <ExternalLink className="size-3 opacity-60" />
            </a>
          </li>
          <li>
            <a
              href="/docs/plugin-sdk/boomflow-sdk.d.ts"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-md px-1.5 py-1 text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-colors"
            >
              <span className="inline-flex items-center gap-1.5 font-mono">
                <FileCode2 className="size-3.5" />
                boomflow-sdk.d.ts
              </span>
              <ExternalLink className="size-3 opacity-60" />
            </a>
          </li>
          <li>
            <a
              href="/docs/plugin-sdk/host-sdk-api.md"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-md px-1.5 py-1 text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-colors"
            >
              <span className="inline-flex items-center gap-1.5 font-mono">
                <FileText className="size-3.5" />
                host-sdk-api.md
              </span>
              <ExternalLink className="size-3 opacity-60" />
            </a>
          </li>
          <li>
            <a
              href="/docs/plugin-sdk/spb-api-matrix.v1.json"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-md px-1.5 py-1 text-muted-foreground hover:bg-muted/80 hover:text-foreground transition-colors"
            >
              <span className="inline-flex items-center gap-1.5 font-mono">
                <FileCode2 className="size-3.5" />
                spb-api-matrix.json
              </span>
              <ExternalLink className="size-3 opacity-60" />
            </a>
          </li>
        </ul>

        <div className="border-t border-border/60 pt-2">
          <div className="mb-1 px-1.5 text-[11px] text-muted-foreground">
            JSON Schemas (Draft 2020-12)
          </div>
          <div className="flex flex-wrap gap-1">
            {manifest.schemas.map((schema) => (
              <a
                key={schema.href}
                href={schema.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded border border-border/70 bg-background px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
              >
                {schema.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <LandingNavbar onSettingsClick={() => setThemeCustomizerOpen(true)} />

      <main className="flex-1">
        <div className="mx-auto max-w-[1260px] px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          {/* Mobile / Tablet Docs Switcher */}
          <div className="mb-6 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="flex w-full items-center justify-between rounded-xl border border-border bg-muted/30 px-4 py-2.5 text-sm font-medium text-foreground cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <BookOpen className="size-4 shrink-0 text-muted-foreground" />
                <span className="truncate">
                  {activeGroupLabel} / {activeDoc.shortTitle}
                </span>
              </span>
              <ChevronDown
                className={cn(
                  'size-4 shrink-0 text-muted-foreground transition-transform',
                  mobileMenuOpen && 'rotate-180'
                )}
              />
            </button>
            {mobileMenuOpen ? (
              <div className="mt-2 rounded-xl border border-border bg-background p-4">
                {sidebarNav}
              </div>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[232px_minmax(0,1fr)] xl:grid-cols-[232px_minmax(0,1fr)_210px]">
            {/* Left Sticky Sidebar */}
            <aside className="hidden lg:block">
              <div className="sticky top-24 max-h-[calc(100vh-7.5rem)] overflow-y-auto pr-2">
                {sidebarNav}
              </div>
            </aside>

            {/* Main Article Column */}
            <article className="min-w-0 max-w-3xl">
              {/* Breadcrumb */}
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Link href="/docs/" className="hover:text-foreground transition-colors">
                  文档
                </Link>
                <span aria-hidden="true">/</span>
                <span>{activeGroupLabel}</span>
              </div>

              {/* Article Header */}
              <header className="mt-3 border-b border-border/70 pb-6">
                <h1 className="text-2xl sm:text-[30px] font-bold tracking-tight text-foreground">
                  {activeDoc.title}
                </h1>
                <p className="mt-2.5 text-[15px] leading-relaxed text-muted-foreground">
                  {activeDoc.description}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 gap-1.5 text-xs cursor-pointer"
                    onClick={() => copyText('markdown', `# ${activeDoc.title}\n\n${activeDoc.body}`)}
                  >
                    {copiedKey === 'markdown' ? (
                      <>
                        <Check className="size-3.5" />
                        <span>已复制 Markdown</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5 text-muted-foreground" />
                        <span>复制 Markdown</span>
                      </>
                    )}
                  </Button>

                  {activeDoc.rawUrl ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                      asChild
                    >
                      <a href={activeDoc.rawUrl} target="_blank" rel="noopener noreferrer">
                        <FileText className="size-3.5" />
                        <span>纯文本原文</span>
                      </a>
                    </Button>
                  ) : null}

                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                    asChild
                  >
                    <a href={activeDoc.sourceUrl} target="_blank" rel="noopener noreferrer">
                      <span>在 GitHub 查看</span>
                      <ExternalLink className="size-3" />
                    </a>
                  </Button>
                </div>
              </header>

              {/* Rendered Markdown */}
              <div className="mt-6">
                <MarkdownContent content={activeDoc.body} skipLeadingH1={false} />
              </div>

              {/* Prev / Next Navigation */}
              <nav
                aria-label="上一篇与下一篇"
                className="mt-12 grid grid-cols-1 gap-3 border-t border-border/70 pt-6 sm:grid-cols-2"
              >
                {prevDoc ? (
                  <Link
                    href={docHref(prevDoc.slug)}
                    className="group flex flex-col gap-1 rounded-xl border border-border/80 p-4 transition-colors hover:border-foreground/25 hover:bg-muted/30"
                  >
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
                      <span>上一篇</span>
                    </span>
                    <span className="text-sm font-medium text-foreground">
                      {prevDoc.shortTitle}
                    </span>
                  </Link>
                ) : (
                  <div className="hidden sm:block" />
                )}

                {nextDoc ? (
                  <Link
                    href={docHref(nextDoc.slug)}
                    className="group flex flex-col items-end gap-1 rounded-xl border border-border/80 p-4 text-right transition-colors hover:border-foreground/25 hover:bg-muted/30"
                  >
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <span>下一篇</span>
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                    <span className="text-sm font-medium text-foreground">
                      {nextDoc.shortTitle}
                    </span>
                  </Link>
                ) : null}
              </nav>
            </article>

            {/* Right Sticky On-This-Page TOC */}
            <aside className="hidden xl:block">
              {activeDoc.headings.length > 0 ? (
                <div className="sticky top-24 max-h-[calc(100vh-7.5rem)] overflow-y-auto pl-2">
                  <div className="mb-2.5 text-xs font-semibold text-foreground">本页目录</div>
                  <ul className="space-y-1.5 border-l border-border/70 pl-3 text-xs">
                    {activeDoc.headings.slice(0, 28).map((heading) => (
                      <li key={heading.id} className={heading.level === 3 ? 'pl-2.5' : ''}>
                        <a
                          href={`#${heading.id}`}
                          className="block leading-snug text-muted-foreground transition-colors hover:text-foreground"
                        >
                          {heading.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </aside>
          </div>
        </div>
      </main>

      <LandingFooter />
      <LandingThemeCustomizer open={themeCustomizerOpen} onOpenChange={setThemeCustomizerOpen} />
    </div>
  )
}
