"use client"

import { useState } from 'react'
import {
  Download,
  Check,
  Copy,
  Monitor,
  ExternalLink,
  Server,
  Terminal,
  BookOpen,
  Cpu,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { GitHubIcon } from '@/components/github-icon'
import {
  GITHUB_ISSUES_URL,
  GITHUB_LATEST_RELEASE_URL,
  GITHUB_MCP_REPO_URL,
  GITHUB_OTA_DOCS_URL,
  GITHUB_RELEASES_URL,
  GITHUB_REPO_URL,
  useLatestGithubRelease,
} from '@/lib/github-release'

const compatibilityItems = [
  '内置 21 款效率工具（Capture 5 款 + Allegro 17 款），含 Gerber V2 制板工艺图与四大宽屏工作台',
  'Cadence SPB 16.6 – 24.1 全支持（含 16.6 32 位 / Tcl 8.4 / step pkg map 与多版本隔离）',
  'Windows 10 / 11（64 位），全线内置企业透明加密兼容模式与注册表布局护盾',
  '内置纯 Go 原生桥接与实时事件流，终端免装 Node.js / Python',
  '全部 SKILL / Tcl 明文开源，国内主源高速 OTA + GitHub 自动回退与 SHA-256 缓存复用',
]

export function PricingSection() {
  const release = useLatestGithubRelease()
  const [copied, setCopied] = useState(false)
  const cloneCmd = `git clone ${GITHUB_REPO_URL}.git`

  const handleCopyClone = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard
        .writeText(cloneCmd)
        .then(() => {
          setCopied(true)
          setTimeout(() => setCopied(false), 1800)
        })
        .catch(() => {})
    }
  }

  return (
    <section id="pricing" className="py-20 sm:py-28">
      <div id="download" className="sr-only" />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center mb-14">
          <Badge variant="outline" className="mb-4 rounded-full px-3.5 py-1">
            下载与开源
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            免费下载 BoomFlow
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            默认通过官方服务器高速直链下载，同时提供 GitHub Releases 作为备选源；支持一键安装与后续在线自动升级。
          </p>
        </div>

        {/* 2-Column Download + Open-Source Bento Grid */}
        <div className="mx-auto max-w-5xl grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">
          {/* Primary Windows Download Card */}
          <Card className="lg:col-span-3 shadow-xl shadow-foreground/5 ring-1 ring-border/80 flex flex-col justify-between">
            <CardContent className="p-7 sm:p-9 space-y-7">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="p-3.5 bg-primary/10 rounded-2xl shrink-0">
                    <Monitor className="h-8 w-8 text-primary" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl sm:text-2xl font-bold">BoomFlow for Windows</h3>
                      {release.tag && (
                        <Badge variant="secondary" className="rounded-full font-mono text-xs">
                          {release.tag}
                        </Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground text-sm mt-1">
                      {[
                        'NSIS 一键安装包 (x64)',
                        release.fileSizeText || '轻量化安装包',
                        release.publishedDate ? `发布于 ${release.publishedDate}` : '',
                        release.isDirectDownload
                          ? release.source === 'ota'
                            ? '官方服务器直连'
                            : 'GitHub Releases 备选源'
                          : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <Button
                  size="lg"
                  className="w-full h-12 text-base font-medium cursor-pointer gap-2 shadow-md shadow-primary/15"
                  asChild
                >
                  <a
                    href={release.downloadUrl}
                    target={release.isDirectDownload ? undefined : '_blank'}
                    rel={release.isDirectDownload ? undefined : 'noopener noreferrer'}
                  >
                    <Download className="h-5 w-5" />
                    <span>
                      {release.tag
                        ? `下载 Windows 安装包 (${release.tag})`
                        : release.loading
                          ? '下载 Windows 安装包'
                          : '前往 GitHub Releases 下载'}
                    </span>
                  </a>
                </Button>

                <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-muted-foreground">
                  <a
                    href={GITHUB_LATEST_RELEASE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
                  >
                    <GitHubIcon className="h-3 w-3" />
                    <span>GitHub 备选下载</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <span className="text-border">•</span>
                  <a
                    href={GITHUB_RELEASES_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
                  >
                    <span>历史版本 &amp; 更新日志</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <span className="text-border">•</span>
                  <a
                    href={GITHUB_ISSUES_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
                  >
                    <span>反馈问题 / 提需求</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <div className="pt-2 border-t border-border/60">
                <p className="text-sm font-semibold mb-3.5">兼容环境与特性说明：</p>
                <ul className="space-y-2.5 text-sm text-muted-foreground">
                  {compatibilityItems.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Check className="text-primary size-4 shrink-0 mt-0.5" strokeWidth={2.5} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Secondary Open-Source & Ecosystem Card */}
          <Card className="lg:col-span-2 bg-muted/40 border-border/70 shadow-sm flex flex-col justify-between">
            <CardContent className="p-7 sm:p-8 flex flex-col justify-between h-full space-y-6">
              <div className="space-y-5">
                <div>
                  <Badge variant="outline" className="rounded-full mb-3 bg-background/80">
                    开源生态 · MIT License
                  </Badge>
                  <h3 className="text-xl font-bold mb-2">全明文开源，按需扩展</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    所有前端、Rust 桌面端、Go 原生桥接与明文 SKILL / Tcl 脚本均已完整开源，支持自行编译或团队内网私有部署。
                  </p>
                </div>

                {/* Quick Resource Links */}
                <div className="space-y-2.5">
                  <a
                    href={GITHUB_REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3 rounded-xl border border-border/60 bg-background/80 p-3.5 transition-all hover:border-primary/40 hover:shadow-xs group"
                  >
                    <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                      <GitHubIcon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-foreground">GitHub 主仓库</p>
                        <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        阅读源码、提交 PR 或 Fork 定制工具
                      </p>
                    </div>
                  </a>

                  <a
                    href={GITHUB_OTA_DOCS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3 rounded-xl border border-border/60 bg-background/80 p-3.5 transition-all hover:border-primary/40 hover:shadow-xs group"
                  >
                    <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                      <Server className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-foreground">私有化 OTA 部署指南</p>
                        <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        保留完整 Go OTA 后端与 1Panel / Docker 方案
                      </p>
                    </div>
                  </a>

                  <a
                    href={GITHUB_MCP_REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3 rounded-xl border border-border/60 bg-background/80 p-3.5 transition-all hover:border-primary/40 hover:shadow-xs group"
                  >
                    <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                      <Cpu className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-foreground">boomflow-cadence-mcp</p>
                        <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        姐妹项目：让 AI Agent 直接读写 Capture 与 Allegro
                      </p>
                    </div>
                  </a>
                </div>
              </div>

              {/* Dev Clone Snippet */}
              <div className="rounded-xl border border-border/70 bg-background/90 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <Terminal className="h-3.5 w-3.5" />
                    <span>从源码克隆开发</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyClone}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                    aria-label="复制 git clone 命令"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-500" />
                        <span className="text-emerald-600 dark:text-emerald-400">已复制</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>复制</span>
                      </>
                    )}
                  </button>
                </div>
                <code className="block text-[11px] font-mono text-foreground whitespace-nowrap overflow-x-auto pb-0.5 select-all">
                  {cloneCmd}
                </code>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Note */}
        <div className="mt-10 text-center">
          <p className="text-muted-foreground text-sm inline-flex flex-wrap items-center justify-center gap-1.5">
            <BookOpen className="h-4 w-4" />
            <span>首次下载如遇 Windows SmartScreen 提示，点「更多信息 → 仍要运行」即可；有疑问欢迎</span>
            <Button variant="link" className="p-0 h-auto cursor-pointer text-sm" asChild>
              <a href="#contact">加入交流群或提 Issue</a>
            </Button>
          </p>
        </div>
      </div>
    </section>
  )
}
