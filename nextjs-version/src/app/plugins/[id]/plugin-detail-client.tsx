"use client"

import React, { useState } from 'react'
import Link from 'next/link'
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Flag,
  MoreHorizontal,
  Shield,
  ShieldCheck,
  Terminal,
} from 'lucide-react'

import { LandingFooter } from '@/app/landing/components/footer'
import { LandingThemeCustomizer } from '@/app/landing/components/landing-theme-customizer'
import { LandingNavbar } from '@/app/landing/components/navbar'
import { MarkdownContent } from '@/components/plugins/markdown-content'
import { PluginIcon } from '@/components/plugins/plugin-icon'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  categoryLabel,
  formatPluginBytes,
  hostsSummary,
  isMostlyEnglish,
  PLUGIN_REPORT_URL,
  pluginSummary,
  pluginTitle,
  runtimeLabel,
  slotLabel,
  trustTierLabel,
  type StaticPluginRecord,
} from '@/lib/plugins-catalog'
import { SITE_URL } from '@/lib/seo'
import { cn } from '@/lib/utils'

type DetailTab = 'overview' | 'scorecard' | 'changelog'

function ScoreBar({ score, total = 4 }: { score: number; total?: number }) {
  return (
    <div className="grid grid-cols-4 gap-1.5" aria-label={`${score} / ${total}`}>
      {Array.from({ length: total }).map((_, idx) => (
        <span
          key={idx}
          className={cn(
            'h-1.5 rounded-full transition-colors',
            idx < score ? 'bg-emerald-500' : 'bg-muted'
          )}
        />
      ))}
    </div>
  )
}

export function PluginDetailClient({
  plugin,
  authorPluginCount,
}: {
  plugin: StaticPluginRecord
  authorPluginCount: number
}) {
  const [themeCustomizerOpen, setThemeCustomizerOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<DetailTab>('overview')
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const title = pluginTitle(plugin)
  const desc = pluginSummary(plugin)
  const isOfficial = plugin.trustTier === 'official' || plugin.trustTier === 'verified'
  const showEnglishHint = isMostlyEnglish(plugin.readme)
  const installHintText = `bfpm inspect ${plugin.id}-${plugin.version}.bfpkg`
  const fullCatalogUrl = `${SITE_URL}/plugins/index.json`
  const fullPackageUrl = `${SITE_URL}${plugin.publicDownloadUrl}`
  const reportHref = `${PLUGIN_REPORT_URL}${encodeURIComponent(`${plugin.id}@${plugin.version}`)}`

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev))
      }, 1800)
    } catch {
      // Ignore clipboard permission errors
    }
  }

  const spbSupportLines = (() => {
    const parts: string[] = []
    if (plugin.engines?.allegro) parts.push(`Allegro ${plugin.engines.allegro}`)
    if (plugin.engines?.capture) parts.push(`Capture ${plugin.engines.capture}`)
    return parts.length > 0 ? parts : [hostsSummary(plugin.hosts)]
  })()

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <LandingNavbar onSettingsClick={() => setThemeCustomizerOpen(true)} />

      <main className="flex-1">
        <div className="mx-auto max-w-[1060px] px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          {/* Back breadcrumb */}
          <Link
            href="/plugins/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            <span>插件</span>
          </Link>

          {/* Header block (exact Paseo Screenshot 2 proportions) */}
          <div className="mt-6 space-y-4">
            <div className="flex items-start gap-3.5">
              <PluginIcon
                id={plugin.id}
                category={plugin.category}
                slot={plugin.slot}
                size="lg"
              />
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                    {title}
                  </h1>
                  {isOfficial ? (
                    <Badge variant="secondary" className="text-[11px] font-medium">
                      官方
                    </Badge>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-flex size-4 items-center justify-center rounded-full bg-foreground/10 text-[10px] font-semibold uppercase text-foreground">
                      {plugin.publisher.slice(0, 1)}
                    </span>
                    <span>{plugin.publisher}</span>
                  </span>
                  <span aria-hidden="true" className="opacity-45">
                    ·
                  </span>
                  <span className="font-mono">v{plugin.version}</span>
                  <span aria-hidden="true" className="opacity-45">
                    ·
                  </span>
                  <span>{trustTierLabel(plugin.trustTier)}</span>
                  <span aria-hidden="true" className="opacity-45">
                    ·
                  </span>
                  <span className="font-mono">{formatPluginBytes(plugin.sizeBytes)}</span>
                </div>
              </div>
            </div>

            <p className="text-[15px] leading-relaxed text-muted-foreground max-w-3xl">
              {desc}
            </p>

            {/* Paseo-style install command bar + direct .bfpkg download + actions menu */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <div className="inline-flex max-w-full items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs sm:text-[13px]">
                <span className="select-none font-mono text-muted-foreground">$</span>
                <code className="truncate font-mono text-foreground">{plugin.id}</code>
                <button
                  type="button"
                  onClick={() => void handleCopy('id', plugin.id)}
                  className="ml-1 inline-flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                  title="复制插件 ID（在 BoomFlow 桌面端插件市场搜索安装）"
                  aria-label="复制插件 ID"
                >
                  {copiedKey === 'id' ? (
                    <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </button>
              </div>

              <Button size="sm" className="h-9 gap-1.5 px-4 cursor-pointer" asChild>
                <a href={plugin.publicDownloadUrl} download>
                  <Download className="size-3.5" />
                  <span>下载 .bfpkg</span>
                </a>
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    className="size-9 cursor-pointer"
                    aria-label="更多操作"
                  >
                    <MoreHorizontal className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                  <DropdownMenuItem
                    onClick={() => void handleCopy('url', fullPackageUrl)}
                    className="cursor-pointer gap-2"
                  >
                    <Copy className="size-3.5" />
                    <span>{copiedKey === 'url' ? '已复制下载链接' : '复制 .bfpkg 下载地址'}</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => void handleCopy('index', fullCatalogUrl)}
                    className="cursor-pointer gap-2"
                  >
                    <Terminal className="size-3.5" />
                    <span>{copiedKey === 'index' ? '已复制目录地址' : '复制官方目录 index.json'}</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => void handleCopy('sha', plugin.downloadSha256)}
                    className="cursor-pointer gap-2"
                  >
                    <ShieldCheck className="size-3.5" />
                    <span>{copiedKey === 'sha' ? '已复制 SHA-256' : '复制包 SHA-256 摘要'}</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild className="cursor-pointer gap-2">
                    <a href={plugin.sourceRepoUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="size-3.5" />
                      <span>查看 GitHub 源码</span>
                    </a>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer gap-2 text-destructive focus:text-destructive">
                    <a href={reportHref} target="_blank" rel="noopener noreferrer">
                      <Flag className="size-3.5" />
                      <span>举报此插件</span>
                    </a>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <p className="text-xs text-muted-foreground">
              在 BoomFlow 桌面端打开「插件市场」直接搜索 <code className="font-mono text-foreground">{plugin.id}</code> 一键安装，或下载 <code className="font-mono text-foreground">.bfpkg</code> 在设置页本地导入。
            </p>
          </div>

          {/* Visual Gallery (clean 2-column grid when <=2 items to avoid OS horizontal scrollbar; carousel when 3+) */}
          <div
            className={cn(
              'mt-7',
              plugin.screenshots.length >= 2
                ? 'flex gap-4 overflow-x-auto pb-2 snap-x'
                : 'grid grid-cols-1 gap-4 md:grid-cols-2'
            )}
          >
            {plugin.screenshots.map((shotUrl, idx) => (
              <div
                key={shotUrl}
                className={cn(
                  'overflow-hidden rounded-xl border border-border bg-muted/30',
                  plugin.screenshots.length >= 2 && 'w-[min(86vw,480px)] shrink-0 snap-start'
                )}
              >
                <img
                  src={shotUrl}
                  alt={`${title} 预览图 ${idx + 1}`}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            ))}

            {/* Architecture & Execution Contract Preview Card */}
            <div
              className={cn(
                'flex flex-col justify-between rounded-xl border border-border bg-card p-5',
                plugin.screenshots.length >= 2 && 'w-[min(86vw,480px)] shrink-0 snap-start'
              )}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    RUNTIME CONTRACT · MANIFEST V1
                  </span>
                  <Badge variant="secondary" className="font-mono text-[11px]">
                    {categoryLabel(plugin.category)}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-lg border border-border/80 bg-muted/35 p-2.5">
                    <div className="text-[11px] text-muted-foreground">运行边界</div>
                    <div className="mt-0.5 font-medium text-foreground">{runtimeLabel(plugin)}</div>
                  </div>
                  <div className="rounded-lg border border-border/80 bg-muted/35 p-2.5">
                    <div className="text-[11px] text-muted-foreground">支持宿主</div>
                    <div className="mt-0.5 font-medium text-foreground">{hostsSummary(plugin.hosts)}</div>
                  </div>
                </div>

                {plugin.commands.length > 0 ? (
                  <div className="rounded-lg border border-border/80 bg-muted/35 p-2.5">
                    <div className="text-[11px] text-muted-foreground">声明命令（{plugin.commands.length}）</div>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {plugin.commands.map((cmd) => (
                        <code
                          key={cmd.id}
                          className="rounded bg-background px-1.5 py-0.5 font-mono text-[11px] text-foreground border border-border/70"
                        >
                          {cmd.id}
                        </code>
                      ))}
                    </div>
                  </div>
                ) : plugin.slot ? (
                  <div className="rounded-lg border border-border/80 bg-muted/35 p-2.5">
                    <div className="text-[11px] text-muted-foreground">资产注入槽位</div>
                    <div className="mt-1 font-mono text-xs text-foreground">
                      {plugin.slot}（{slotLabel(plugin.slot)}）
                    </div>
                  </div>
                ) : null}

                {plugin.hooks.length > 0 ? (
                  <div className="rounded-lg border border-border/80 bg-muted/35 p-2.5">
                    <div className="text-[11px] text-muted-foreground">管线钩子（Hooks）</div>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {plugin.hooks.map((h) => (
                        <code
                          key={`${h.event}:${h.command}`}
                          className="rounded bg-background px-1.5 py-0.5 font-mono text-[11px] text-foreground border border-border/70"
                        >
                          {h.event}
                        </code>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-2.5 font-mono text-[11px] text-muted-foreground">
                <span className="truncate">SHA-256: {plugin.downloadSha256.slice(0, 16)}…</span>
                <span className="text-emerald-600 dark:text-emerald-400">VERIFIED</span>
              </div>
            </div>
          </div>

          {/* 2-Column Main Content + Right Paseo Sidebar */}
          <div className="mt-9 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_292px] lg:items-start">
            {/* Left Main Column */}
            <div className="min-w-0">
              {/* Paseo pill tabs */}
              <div
                className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-muted/50 p-1"
                role="tablist"
                aria-label="插件详情分区"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'overview'}
                  onClick={() => setActiveTab('overview')}
                  className={cn(
                    'rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer',
                    activeTab === 'overview'
                      ? 'bg-background text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  概览
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'scorecard'}
                  onClick={() => setActiveTab('scorecard')}
                  className={cn(
                    'rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer',
                    activeTab === 'scorecard'
                      ? 'bg-background text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  评分卡
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'changelog'}
                  onClick={() => setActiveTab('changelog')}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer',
                    activeTab === 'changelog'
                      ? 'bg-background text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <span>更新记录</span>
                  <span className="rounded-full bg-muted px-1.5 py-0.2 font-mono text-[11px] text-muted-foreground">
                    {plugin.releases.length}
                  </span>
                </button>
              </div>

              {/* Tab 1: 概览 */}
              {activeTab === 'overview' ? (
                <div role="tabpanel" className="mt-6 space-y-5">
                  {showEnglishHint ? (
                    <div className="rounded-xl border border-border bg-muted/35 px-4 py-2.5 text-xs text-muted-foreground">
                      该插件的详细 README 目前以英文编写，顶部摘要、评分卡与权限说明已提供中文翻译。
                    </div>
                  ) : null}

                  <MarkdownContent content={plugin.readme || desc} />

                  {/* Quick installation & CLI verification guide */}
                  <div className="mt-8 rounded-xl border border-border bg-muted/25 p-5 space-y-3">
                    <h3 className="text-base font-semibold tracking-tight text-foreground">
                      快速安装与验证
                    </h3>
                    <ol className="list-decimal pl-5 space-y-1.5 text-sm text-muted-foreground leading-relaxed">
                      <li>
                        在 BoomFlow Desktop（v0.4.0+）的「设置 → 插件市场」启用插件市场，回到首页切换到「插件市场」Tab 搜索{' '}
                        <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                          {title}
                        </code>{' '}
                        点击一键安装。
                      </li>
                      <li>
                        若处于离线/内网环境，可点击上方「下载 .bfpkg」后，在桌面端「插件市场 → 导入本地 .bfpkg」直接校验安装。
                      </li>
                      <li>
                        开发者可使用 <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">bfpm</code> 本地检验归档完整性：
                      </li>
                    </ol>
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3.5 py-2.5 font-mono text-xs text-foreground">
                      <code className="truncate">{installHintText}</code>
                      <button
                        type="button"
                        onClick={() => void handleCopy('cli', installHintText)}
                        className="shrink-0 text-muted-foreground hover:text-foreground cursor-pointer"
                        aria-label="复制校验命令"
                      >
                        {copiedKey === 'cli' ? (
                          <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="size-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Tab 2: 评分卡 (Paseo Scorecard) */}
              {activeTab === 'scorecard' ? (
                <div role="tabpanel" className="mt-6 space-y-6">
                  <div className="rounded-xl border border-border bg-card p-5 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="size-5 text-emerald-600 dark:text-emerald-400" />
                        <h3 className="text-base font-semibold text-foreground">
                          自动化安全与契约审核：{plugin.scorecard.reviewLabel}
                        </h3>
                      </div>
                      <Badge variant="secondary" className="font-mono text-xs">
                        {plugin.scorecard.healthScore} / 4 · {plugin.scorecard.healthLabel}
                      </Badge>
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      遵循「不执行插件代码（Review without execution）」原则：仅在零密钥环境验证固定源码、Manifest v1 契约、确定性打包哈希与权限边界。正当业务所需能力会客观披露于下方，不扣减健康度评分。
                    </p>
                  </div>

                  {/* Passed Checks */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-foreground">通过的检查项</h3>
                    <div className="divide-y divide-border rounded-xl border border-border bg-card">
                      {plugin.scorecard.passed.map((item) => (
                        <div key={item.id} className="flex items-start gap-3 p-4">
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          <div className="min-w-0 space-y-0.5">
                            <div className="text-sm font-medium text-foreground">{item.title}</div>
                            <p className="text-xs leading-relaxed text-muted-foreground">
                              {item.summary}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Neutral Capability Disclosures */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-foreground">能力与权限透明披露</h3>
                    <div className="divide-y divide-border rounded-xl border border-border bg-card">
                      {plugin.scorecard.capabilities.map((cap) => (
                        <div key={cap.id} className="flex items-start gap-3 p-4">
                          {cap.level === 'elevated' ? (
                            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-500" />
                          ) : (
                            <Shield className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                          )}
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-medium text-foreground">{cap.label}</span>
                              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                                {cap.id}
                              </code>
                            </div>
                            <p className="text-xs leading-relaxed text-muted-foreground">
                              {cap.detail}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Provenance & Digest */}
                  <div className="rounded-xl border border-border bg-muted/25 p-4 space-y-2.5 text-xs">
                    <div className="font-semibold text-foreground">制品溯源（SHA-256）</div>
                    <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2 font-mono text-[11.5px] text-muted-foreground">
                      <span className="truncate">{plugin.downloadSha256}</span>
                      <button
                        type="button"
                        onClick={() => void handleCopy('scorecard-sha', plugin.downloadSha256)}
                        className="shrink-0 text-muted-foreground hover:text-foreground cursor-pointer"
                        aria-label="复制 SHA-256"
                      >
                        {copiedKey === 'scorecard-sha' ? (
                          <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Copy className="size-3.5" />
                        )}
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 pt-1">
                      <a
                        href={plugin.sourceRepoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-muted-foreground underline underline-offset-4 hover:text-foreground"
                      >
                        <span>在 GitHub 查看完整源码</span>
                        <ExternalLink className="size-3" />
                      </a>
                      <a
                        href="/plugins/index.json"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-muted-foreground underline underline-offset-4 hover:text-foreground"
                      >
                        <span>查看静态目录 index.json</span>
                        <ExternalLink className="size-3" />
                      </a>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Tab 3: 更新记录 */}
              {activeTab === 'changelog' ? (
                <div role="tabpanel" className="mt-6 space-y-4">
                  {plugin.releases.map((rel) => (
                    <div key={rel.version} className="rounded-xl border border-border bg-card p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-base font-semibold text-foreground">
                            v{rel.version}
                          </span>
                          <Badge variant="secondary" className="text-[11px]">
                            最新
                          </Badge>
                        </div>
                        <span className="font-mono text-xs text-muted-foreground">
                          {rel.publishedAt}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-muted-foreground">{rel.notes}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {formatPluginBytes(rel.sizeBytes)} · SHA-256 {rel.downloadSha256.slice(0, 12)}…
                        </span>
                        <Button size="sm" variant="outline" className="h-8 gap-1.5 text-xs cursor-pointer" asChild>
                          <a href={rel.downloadUrl} download>
                            <Download className="size-3.5" />
                            <span>下载 .bfpkg</span>
                          </a>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Right Sticky Sidebar (Exact 3 Paseo Cards) */}
            <aside className="space-y-4 lg:sticky lg:top-24">
              {/* Card 1: 健康度 & 审核结果 */}
              <div className="rounded-xl border border-border bg-card p-4 space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">健康度</span>
                    <span className="font-medium text-foreground">{plugin.scorecard.healthLabel}</span>
                  </div>
                  <ScoreBar score={plugin.scorecard.healthScore} />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">审核结果</span>
                    <span className="font-medium text-foreground">{plugin.scorecard.reviewLabel}</span>
                  </div>
                  <ScoreBar score={plugin.scorecard.reviewScore} />
                </div>
              </div>

              {/* Card 2: 详情 */}
              <div className="rounded-xl border border-border bg-card p-4 space-y-4">
                <h2 className="text-xs font-semibold text-muted-foreground">详情</h2>
                <dl className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">版本</dt>
                    <dd className="font-mono text-foreground">{plugin.version}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">兼容性</dt>
                    <dd className="font-mono text-foreground">
                      BoomFlow {plugin.engines?.boomflow || '>=0.4.0'}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="shrink-0 text-muted-foreground">支持宿主</dt>
                    <dd className="space-y-0.5 text-right font-mono text-foreground">
                      {spbSupportLines.map((line) => (
                        <div key={line}>{line}</div>
                      ))}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="shrink-0 text-muted-foreground">运行环境</dt>
                    <dd className="text-right text-foreground">{runtimeLabel(plugin)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">许可证</dt>
                    <dd className="font-mono text-foreground">{plugin.license || 'MIT'}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">包体积</dt>
                    <dd className="font-mono text-foreground">
                      {formatPluginBytes(plugin.sizeBytes)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">首次上架</dt>
                    <dd className="font-mono text-foreground">{plugin.publishedAt}</dd>
                  </div>
                </dl>

                {plugin.tags.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 border-t border-border/70 pt-3">
                    {plugin.tags.map((tag) => (
                      <Link
                        key={tag}
                        href={`/plugins/?q=${encodeURIComponent(tag)}`}
                        className="rounded-full border border-border/80 bg-muted/40 px-2.5 py-0.5 text-[11px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
                      >
                        {tag}
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>

              {/* Card 3: 作者 */}
              <div className="rounded-xl border border-border bg-card p-4 space-y-3.5">
                <h2 className="text-xs font-semibold text-muted-foreground">作者</h2>
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-muted text-sm font-semibold uppercase text-foreground">
                    {plugin.publisher.slice(0, 1)}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-foreground">
                      {plugin.publisher}
                    </div>
                    <div className="truncate font-mono text-[11px] text-muted-foreground">
                      {plugin.publisherId}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  <a
                    href={plugin.sourceRepoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground transition-colors"
                  >
                    GitHub
                  </a>
                  <a
                    href="/plugins/index.json"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-foreground transition-colors"
                  >
                    index.json
                  </a>
                  <Link
                    href={`/plugins/?author=${encodeURIComponent(plugin.publisher)}`}
                    className="hover:text-foreground transition-colors"
                  >
                    {authorPluginCount} 个插件 →
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <LandingFooter />
      <LandingThemeCustomizer open={themeCustomizerOpen} onOpenChange={setThemeCustomizerOpen} />
    </div>
  )
}
