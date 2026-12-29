"use client"

import React, { useState } from 'react'
import Link from 'next/link'
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Cpu,
  FolderArchive,
  History,
  Monitor,
  Package,
  Puzzle,
  Terminal,
} from 'lucide-react'

import { LandingFooter } from '@/app/landing/components/footer'
import { LandingThemeCustomizer } from '@/app/landing/components/landing-theme-customizer'
import { LandingNavbar } from '@/app/landing/components/navbar'
import {
  GITHUB_MCP_RELEASES_URL,
  GITHUB_MCP_REPO_URL,
  GITHUB_RELEASES_URL,
  GITHUB_REPO_URL,
  useLatestGithubRelease,
  useLatestMcpRelease,
} from '@/lib/github-release'
import { cn } from '@/lib/utils'

interface DownloadClientProps {
  fallbackTag: string
  fallbackDate: string
  releaseCount: number
  pluginCount: number
}

function WindowsMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      className={cn('size-4', className)}
    >
      <path d="M1.5 2.75 7.4 1.9v5.65H1.5V2.75Zm6.85-.98L14.5.9v6.65H8.35V1.77ZM1.5 8.45h5.9v5.65l-5.9-.85V8.45Zm6.85 0h6.15v6.65l-6.15-.88V8.45Z" />
    </svg>
  )
}

export function DownloadClient({
  fallbackTag,
  fallbackDate,
  releaseCount,
  pluginCount,
}: DownloadClientProps) {
  const [themeCustomizerOpen, setThemeCustomizerOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const release = useLatestGithubRelease()
  const mcpRelease = useLatestMcpRelease()

  const activeTag = release.tag || fallbackTag || 'v0.4.1'
  const activeDate = release.publishedDate || fallbackDate
  const otaDirect = release.isOtaDirectDownload || release.isDirectDownload
  const githubDirect = release.isGithubDirectDownload
  const portableDirect = release.isPortableDirectDownload
  const cloneCommand = `git clone ${GITHUB_REPO_URL}.git`
  const skillInstallCommand = 'npx skills add boooomkoko/BoomFlow'

  const handleCopyCommand = async (key: string, cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd)
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(null), 1600)
    } catch {
      // Ignore clipboard permission errors
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <LandingNavbar onSettingsClick={() => setThemeCustomizerOpen(true)} />

      <main className="flex-1">
        <div className="mx-auto max-w-[780px] px-4 sm:px-6 py-10 sm:py-14">
          {/* Clean Header */}
          <div className="space-y-1.5">
            <h1 className="text-3xl sm:text-[34px] font-bold tracking-tight text-foreground">
              下载
            </h1>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
              <span className="font-mono">{activeTag}</span>
              {activeDate ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-xs">{activeDate}</span>
                </>
              ) : null}
              <span aria-hidden="true">·</span>
              <Link
                href="/changelog/"
                className="text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
              >
                更新内容
              </Link>
            </div>
          </div>

          <div className="mt-8 space-y-4">
            {/* Card 1: Desktop App (Primary) */}
            <section className="rounded-2xl border border-border/80 bg-card overflow-hidden">
              <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-5">
                <div className="space-y-1">
                  <h2 className="text-base font-semibold tracking-tight text-foreground">
                    桌面端
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    推荐，包含桌面工作台、原生 Cadence 桥接与插件运行时
                  </p>
                </div>
                <Monitor className="size-4 shrink-0 text-muted-foreground mt-0.5" />
              </div>

              <div className="divide-y divide-border/70 border-t border-border/70">
                {/* Row 1: Windows Installer */}
                <div className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <WindowsMark className="shrink-0 text-foreground" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-foreground">
                          Windows 安装版
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          NSIS x64
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        支持国内高速 OTA 自动更新，无需安装 Node.js 或 Python
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={release.otaDownloadUrl}
                        target={otaDirect ? undefined : '_blank'}
                        rel={otaDirect ? undefined : 'noopener noreferrer'}
                        title={
                          release.otaFileName
                            ? `国内服务器直连下载 ${release.otaFileName}`
                            : '通过国内服务器高速下载 Windows 安装包'
                        }
                        className="inline-flex h-8 items-center justify-center rounded-full bg-foreground px-4 text-xs font-medium text-background transition-opacity hover:opacity-90"
                      >
                        国内高速下载
                      </a>
                      <a
                        href={release.githubDownloadUrl}
                        target={githubDirect ? undefined : '_blank'}
                        rel={githubDirect ? undefined : 'noopener noreferrer'}
                        title={
                          release.githubFileName
                            ? `通过 GitHub Releases 下载 ${release.githubFileName}`
                            : '通过 GitHub Releases 下载 Windows 安装包'
                        }
                        className="inline-flex h-8 items-center justify-center rounded-full border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                      >
                        GitHub
                      </a>
                    </div>
                    <span className="text-[11px] text-muted-foreground">
                      {[
                        '需要 Windows 10 / 11 (x64)',
                        'Cadence SPB 16.6 – 25.1',
                        release.githubFileSizeText || '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                  </div>
                </div>

                {/* Row 2: Windows Portable */}
                <div className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <FolderArchive className="size-4 shrink-0 text-foreground" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-foreground">
                          Windows 便携版
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          ZIP
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        解压即用，配置与缓存独立保存在同级 data/ 目录，不写入 AppData
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
                    <a
                      href={release.portableDownloadUrl}
                      target={portableDirect ? undefined : '_blank'}
                      rel={portableDirect ? undefined : 'noopener noreferrer'}
                      title={
                        release.portableFileName
                          ? `免安装便携版：${release.portableFileName}`
                          : '通过 GitHub Releases 下载免安装便携版 ZIP'
                      }
                      className="inline-flex h-8 items-center justify-center rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      下载 Portable ZIP
                    </a>
                    <span className="text-[11px] text-muted-foreground">
                      {release.portableFileSizeText
                        ? `${release.portableFileSizeText} · GitHub Releases`
                        : '适合离线工作站与受限权限电脑'}
                    </span>
                  </div>
                </div>

                {/* Row 3: Source Clone (Paseo Homebrew-style copy command row) */}
                <div className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <Terminal className="size-4 shrink-0 text-foreground" />
                    <span className="text-sm font-medium text-foreground">源码构建</span>
                  </div>

                  <div className="flex items-center gap-2 rounded-lg border border-border/80 bg-muted/40 px-3 py-1.5 max-w-full">
                    <code className="truncate font-mono text-xs text-muted-foreground select-all">
                      $ {cloneCommand}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopyCommand('clone', cloneCommand)}
                      className="inline-flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                      aria-label="复制克隆命令"
                      title="复制克隆命令"
                    >
                      {copiedKey === 'clone' ? (
                        <Check className="size-3.5 text-foreground" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Card 2: Collapsible Upgrade & Historical Releases (Paseo accordion card rhythm) */}
            <section className="rounded-2xl border border-border/80 bg-card overflow-hidden">
              <button
                type="button"
                onClick={() => setHistoryOpen((v) => !v)}
                aria-expanded={historyOpen}
                className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-muted/25 cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-foreground text-background">
                    <History className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-foreground">
                      升级说明与历史发行版
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">
                      包含全部 {releaseCount} 个历史版本、SmartScreen 放行指引与跨版本桥接修复说明
                    </p>
                  </div>
                </div>
                <ChevronDown
                  className={cn(
                    'size-4 shrink-0 text-muted-foreground transition-transform duration-200',
                    historyOpen && 'rotate-180'
                  )}
                />
              </button>

              {historyOpen ? (
                <div className="border-t border-border/70 px-6 py-4 space-y-3 text-xs leading-relaxed text-muted-foreground">
                  <ul className="space-y-1.5 list-disc pl-4">
                    <li>
                      <strong className="font-medium text-foreground">升级后重新部署桥接</strong>：从旧版本升级至{' '}
                      <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px] text-foreground">
                        {activeTag}
                      </code>{' '}
                      后，请打开「设置页 → Cadence 连接设置」执行一次桥接修复并重启 Allegro / OrCAD Capture。
                    </li>
                    <li>
                      <strong className="font-medium text-foreground">Windows SmartScreen 提示</strong>：开源个人项目安装包未购买商业 EV 证书，如遇系统拦截点击「更多信息 → 仍要运行」即可。
                    </li>
                    <li>
                      <strong className="font-medium text-foreground">企业透明加密（DLP）兼容</strong>：如后台批处理被拦截导致异常退出，可在工具设置内开启「透明加密环境兼容模式」。
                    </li>
                  </ul>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Link
                      href="/changelog/"
                      className="inline-flex h-7 items-center rounded-full border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      查看完整更新日志
                    </Link>
                    <Link
                      href="/docs/"
                      className="inline-flex h-7 items-center rounded-full border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      安装与快速上手
                    </Link>
                    <a
                      href={GITHUB_RELEASES_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-7 items-center gap-1 rounded-full border border-border bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      <span>GitHub 全部发行版</span>
                      <ArrowUpRight className="size-3" />
                    </a>
                  </div>
                </div>
              ) : null}
            </section>

            {/* Card 3: Plugin Ecosystem & Developer SDK */}
            <section className="rounded-2xl border border-border/80 bg-card overflow-hidden">
              <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-5">
                <div className="space-y-1">
                  <h2 className="text-base font-semibold tracking-tight text-foreground">
                    插件与开发者工具
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    纯静态目录分发、离线 .bfpkg 安装包与 AI 友好 SDK 契约
                  </p>
                </div>
                <Puzzle className="size-4 shrink-0 text-muted-foreground mt-0.5" />
              </div>

              <div className="divide-y divide-border/70 border-t border-border/70">
                <div className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <Package className="size-4 shrink-0 text-foreground" />
                    <div className="min-w-0">
                      <span className="text-sm font-medium text-foreground">
                        插件市场离线包（{pluginCount} 款官方插件）
                      </span>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        桌面端内置同步，亦可在网页端直接下载 .bfpkg 本地导入
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      href="/plugins/"
                      className="inline-flex h-8 items-center justify-center rounded-full bg-foreground px-4 text-xs font-medium text-background transition-opacity hover:opacity-90"
                    >
                      浏览插件
                    </Link>
                    <a
                      href="/plugins/index.json"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center justify-center rounded-full border border-border bg-background px-3.5 font-mono text-xs text-foreground transition-colors hover:bg-muted"
                    >
                      index.json
                    </a>
                  </div>
                </div>

                <div className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <Terminal className="size-4 shrink-0 text-foreground" />
                    <div className="min-w-0">
                      <span className="text-sm font-medium text-foreground">
                        Agent Skill（完整 SDK 契约）
                      </span>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        支持 Antigravity、Claude Code、Cursor、Codex 与 Trae，配合{' '}
                        <Link
                          href="/docs/plugin-sdk/"
                          className="underline underline-offset-4 hover:text-foreground transition-colors"
                        >
                          开发文档
                        </Link>{' '}
                        使用
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 rounded-lg border border-border/80 bg-muted/40 px-3 py-1.5 max-w-full">
                    <code className="truncate font-mono text-xs text-muted-foreground select-all">
                      $ {skillInstallCommand}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopyCommand('skill', skillInstallCommand)}
                      className="inline-flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                      aria-label="复制 Skill 安装命令"
                      title="复制 Skill 安装命令"
                    >
                      {copiedKey === 'skill' ? (
                        <Check className="size-3.5 text-foreground" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Card 4: AI / MCP Ecosystem */}
            <section className="rounded-2xl border border-border/80 bg-card overflow-hidden">
              <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-5">
                <div className="space-y-1">
                  <h2 className="text-base font-semibold tracking-tight text-foreground">
                    AI / MCP 生态
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    让 Claude Code、Cursor、Antigravity 等 AI 助手直接读写 OrCAD Capture 与 Allegro PCB
                  </p>
                </div>
                <Cpu className="size-4 shrink-0 text-muted-foreground mt-0.5" />
              </div>

              <div className="divide-y divide-border/70 border-t border-border/70">
                <div className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <Cpu className="size-4 shrink-0 text-foreground" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-foreground">
                          boomflow-cadence-mcp
                        </span>
                        {mcpRelease.tag ? (
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {mcpRelease.tag}
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        独立开源单 Go 二进制 MCP Server，与 BoomFlow 桌面端互不冲突
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={mcpRelease.isDirectDownload ? mcpRelease.downloadUrl : GITHUB_MCP_RELEASES_URL}
                      target={mcpRelease.isDirectDownload ? undefined : '_blank'}
                      rel={mcpRelease.isDirectDownload ? undefined : 'noopener noreferrer'}
                      className="inline-flex h-8 items-center gap-1 justify-center rounded-full bg-foreground px-4 text-xs font-medium text-background transition-opacity hover:opacity-90"
                    >
                      <span>下载 MCP</span>
                      <ArrowUpRight className="size-3" />
                    </a>
                    <Link
                      href="/docs/mcp-integration/"
                      className="inline-flex h-8 items-center justify-center rounded-full border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      接入文档
                    </Link>
                    <a
                      href={GITHUB_MCP_REPO_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center gap-1 justify-center rounded-full border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      <span>GitHub</span>
                      <ArrowUpRight className="size-3" />
                    </a>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <LandingFooter />
      <LandingThemeCustomizer open={themeCustomizerOpen} onOpenChange={setThemeCustomizerOpen} />
    </div>
  )
}
