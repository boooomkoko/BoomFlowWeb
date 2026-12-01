"use client"

import Image from 'next/image'
import { ArrowRight, Bot, Download, Sparkles, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DotPattern } from '@/components/dot-pattern'
import { GitHubIcon } from '@/components/github-icon'
import {
  GITHUB_REPO_URL,
  useLatestGithubRelease,
  useLatestMcpRelease,
} from '@/lib/github-release'

const smoothScrollTo = (targetId: string) => {
  const element = document.querySelector(targetId)
  if (element) {
    element.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }
}

export function HeroSection() {
  const release = useLatestGithubRelease()
  const mcpRelease = useLatestMcpRelease()

  return (
    <section id="hero" className="relative overflow-hidden bg-gradient-to-b from-background via-background to-muted/20 pt-12 sm:pt-16 pb-20 sm:pb-24">
      {/* Background Pattern */}
      <div className="absolute inset-0 pointer-events-none">
        <DotPattern className="opacity-80" size="md" fadeStyle="ellipse" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="mx-auto max-w-4xl text-center">
          {/* Open-Source Announcement Pill */}
          <div className="mb-6 flex justify-center">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex"
            >
              <Badge
                variant="outline"
                className="px-4 py-1.5 rounded-full bg-background/80 backdrop-blur-sm border-border hover:border-foreground/40 transition-colors gap-2 text-xs sm:text-sm font-medium shadow-xs"
              >
                <span className="relative flex size-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>
                <span>MIT 完全开源 · 现已上线 GitHub</span>
                {release.tag && (
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-foreground">
                    {release.tag}
                  </span>
                )}
                <ArrowRight className="w-3.5 h-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </Badge>
            </a>
          </div>

          {/* Main Headline */}
          <h1 className="mb-5 text-4xl font-bold tracking-tight leading-[1.15] sm:text-6xl lg:text-[4.25rem] text-balance">
            让 Cadence PCB 设计
            <span className="block mt-2 bg-gradient-to-r from-primary via-primary/80 to-primary/55 bg-clip-text text-transparent">
              更高效，更顺手
            </span>
          </h1>

          {/* Subheading */}
          <p className="mx-auto mb-8 max-w-2xl text-base sm:text-lg lg:text-xl text-muted-foreground leading-relaxed text-pretty">
            专为 OrCAD Capture 与 Allegro PCB Editor 打造的开源桌面效率工具。
            基于 Tauri v2 与零依赖原生 Go 桥接，免装 Node.js，支持 GitHub Releases 签名自动更新。
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col gap-3.5 sm:flex-row sm:justify-center">
            <Button
              size="lg"
              className="h-12 px-7 text-base font-medium cursor-pointer shadow-md shadow-primary/15 gap-2"
              asChild
            >
              <a
                href={release.downloadUrl}
                target={release.isDirectDownload ? undefined : '_blank'}
                rel={release.isDirectDownload ? undefined : 'noopener noreferrer'}
              >
                <Download className="h-4 w-4" />
                <span>
                  {release.tag ? `下载 Windows 版 (${release.tag})` : '下载 Windows 版'}
                </span>
              </a>
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="h-12 px-7 text-base font-medium cursor-pointer bg-background/80 backdrop-blur-sm gap-2"
              asChild
            >
              <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer">
                <GitHubIcon className="h-4 w-4" />
                <span>GitHub 开源仓库</span>
                {release.stars !== null && release.stars > 0 && (
                  <span className="ml-0.5 inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-semibold">
                    <Star className="h-3 w-3 fill-current" />
                    {release.stars}
                  </span>
                )}
              </a>
            </Button>
          </div>

          {/* Subtle Meta Row */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs sm:text-sm text-muted-foreground">
            <span>Windows 10 / 11</span>
            <span className="text-border">•</span>
            <span>Cadence 17.2+</span>
            <span className="text-border">•</span>
            <span>零 Node.js 依赖</span>
            <span className="text-border">•</span>
            <span>{release.fileSizeText ? `安装包 ${release.fileSizeText}` : '轻量级原生安装包'}</span>
          </div>

          {/* Above-the-fold MCP Ecosystem Spotlight Bar */}
          <div className="mt-7 flex justify-center">
            <a
              href="#mcp"
              onClick={(e) => {
                e.preventDefault()
                smoothScrollTo('#mcp')
              }}
              className="group inline-flex flex-wrap sm:flex-nowrap items-center justify-center gap-2.5 sm:gap-3 rounded-full border border-border/80 bg-card/85 px-4 py-2 text-left shadow-sm backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card hover:shadow-md cursor-pointer max-w-3xl"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                <Sparkles className="size-3" />
                <span>AI × MCP</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-muted-foreground sm:whitespace-nowrap">
                <Bot className="size-4 text-primary hidden sm:inline shrink-0" />
                <span>
                  同源开源 <strong className="font-semibold text-foreground font-mono">boomflow-cadence-mcp</strong>
                  {mcpRelease.tag ? ` (${mcpRelease.tag})` : ''} · 让 AI 直接操作 Capture 与 Allegro
                </span>
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary shrink-0">
                <span>查看详情</span>
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </a>
          </div>
        </div>

        {/* Hero Product Preview */}
        <div className="mx-auto mt-10 sm:mt-12 max-w-3xl">
          <div className="relative group">
            {/* Soft ambient glow behind showcase */}
            <div className="pointer-events-none absolute -inset-x-6 -top-8 bottom-8 bg-gradient-to-b from-primary/20 via-primary/10 to-transparent rounded-full blur-3xl opacity-70" />

            <div className="relative rounded-2xl border border-border/80 bg-muted/40 p-2 sm:p-3 shadow-2xl shadow-foreground/10 backdrop-blur-sm">
              <div className="overflow-hidden rounded-xl border border-border/60 bg-card">
                <Image
                  src="/BoomFlow_Light.png"
                  alt="BoomFlow 桌面应用界面预览（亮色模式）"
                  width={765}
                  height={681}
                  className="w-full h-auto block dark:hidden"
                  priority
                />
                <Image
                  src="/BoomFlow_Dark.png"
                  alt="BoomFlow 桌面应用界面预览（暗色模式）"
                  width={765}
                  height={681}
                  className="w-full h-auto hidden dark:block"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
