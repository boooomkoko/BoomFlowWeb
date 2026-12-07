"use client"

import { useState } from 'react'
import Image from 'next/image'
import {
  ArrowRight,
  Bot,
  Cpu,
  Download,
  Palette,
  Sparkles,
  Star,
  Wrench,
} from 'lucide-react'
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

type ShowcaseSlide = {
  id: 'lcsc' | 'tools' | 'themes'
  label: string
  shortLabel: string
  icon: typeof Cpu
  caption: string
  lightSrc: string
  darkSrc: string
  width: number
  height: number
  alt: string
}

const showcaseSlides: ShowcaseSlide[] = [
  {
    id: 'lcsc',
    label: '立创一键建库 · 四宫格',
    shortLabel: '立创建库',
    icon: Cpu,
    caption: 'SY8368 宽屏双栏四宫格：实物图 · WebGL 3D 去标 · 通用原理图符号 · 异形 PCB 封装',
    lightSrc: '/showcase/lcsc-light.png',
    darkSrc: '/showcase/lcsc-dark.png',
    width: 2400,
    height: 1696,
    alt: 'BoomFlow 立创商城一键建库宽屏双栏四宫格实机预览',
  },
  {
    id: 'tools',
    label: '四大核心效率工具',
    shortLabel: '核心工具',
    icon: Wrench,
    caption: '立创一键建库 · 差分过孔挖空 · PCB 配色复用（6 套主题）· 封装库路径管理实机界面',
    lightSrc: '/showcase/tools-light.png',
    darkSrc: '/showcase/tools-dark.png',
    width: 2560,
    height: 1712,
    alt: 'BoomFlow 四大核心效率工具实机界面预览',
  },
  {
    id: 'themes',
    label: '多版本隔离 & 6 套主题',
    shortLabel: '主题与多版本',
    icon: Palette,
    caption: 'SPB 16.6 – 24.1 多版本全局切换 · Lyra 0px 工业直角 / Nova / Maia · Gerber 一键导出',
    lightSrc: '/showcase/themes-light.png',
    darkSrc: '/showcase/themes-dark.png',
    width: 2400,
    height: 1416,
    alt: 'BoomFlow 6 套官方 shadcn 主题与多版本 SPB 切换实机预览',
  },
]

export function HeroSection() {
  const release = useLatestGithubRelease()
  const mcpRelease = useLatestMcpRelease()
  const [activeSlideId, setActiveSlideId] = useState<ShowcaseSlide['id']>('lcsc')

  const activeSlide =
    showcaseSlides.find((slide) => slide.id === activeSlideId) || showcaseSlides[0]

  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-gradient-to-b from-background via-background to-muted/20 pt-12 sm:pt-16 pb-20 sm:pb-24"
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 pointer-events-none">
        <DotPattern className="opacity-80" size="md" fadeStyle="ellipse" />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="mx-auto max-w-4xl text-center">
          {/* Open-Source & 16.6 Announcement Pill */}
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
                <span>MIT 完全开源 · 现已支持 Cadence SPB 16.6 – 24.1</span>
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
            <span className="block text-primary/90 text-xl sm:text-2xl lg:text-3xl font-semibold tracking-normal mb-2">
              BoomFlow 开源桌面效率工作台
            </span>
            让 Cadence PCB 设计
            <span className="block mt-2 bg-gradient-to-r from-primary via-primary/80 to-primary/55 bg-clip-text text-transparent">
              更高效，更顺手
            </span>
          </h1>

          {/* Subheading */}
          <p className="mx-auto mb-8 max-w-2xl text-base sm:text-lg lg:text-xl text-muted-foreground leading-relaxed text-pretty">
            专为 <strong className="font-semibold text-foreground">OrCAD Capture &amp; Allegro PCB Editor（SPB 16.6 – 24.1）</strong>
            打造的 380px 贴边工作台。内置立创一键建库与 3D 去标、真矢量丝印、差分过孔挖空、PCB 配色复用等 18 款工具，零 Node.js / Python 依赖。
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
            <span>Windows 10 / 11 (x64)</span>
            <span className="text-border">•</span>
            <span className="font-medium text-foreground/90">Cadence SPB 16.6 – 24.1</span>
            <span className="text-border">•</span>
            <span>18 款内置工具</span>
            <span className="text-border">•</span>
            <span>零 Node.js / Python 依赖</span>
            <span className="text-border">•</span>
            <span>{release.fileSizeText ? `安装包 ${release.fileSizeText}` : '安装包约 8.9 MB'}</span>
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

        {/* Interactive Real-UI Showcase Stage */}
        <div className="mx-auto mt-10 sm:mt-14 max-w-5xl">
          {/* Switcher Pills */}
          <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
            {showcaseSlides.map((slide) => {
              const Icon = slide.icon
              const isActive = slide.id === activeSlide.id
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveSlideId(slide.id)}
                  className={`cursor-pointer inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs sm:text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'border-primary/50 bg-primary text-primary-foreground shadow-sm'
                      : 'border-border/80 bg-background/80 text-muted-foreground hover:border-foreground/30 hover:text-foreground'
                  }`}
                >
                  <Icon className="size-3.5 shrink-0" />
                  <span className="hidden sm:inline">{slide.label}</span>
                  <span className="sm:hidden">{slide.shortLabel}</span>
                </button>
              )
            })}
          </div>

          <div className="relative group">
            {/* Soft ambient glow behind showcase */}
            <div className="pointer-events-none absolute -inset-x-6 -top-8 bottom-8 bg-gradient-to-b from-primary/20 via-primary/10 to-transparent rounded-full blur-3xl opacity-70" />

            <div className="relative rounded-2xl border border-border/80 bg-muted/40 p-2 sm:p-3 shadow-2xl shadow-foreground/10 backdrop-blur-sm">
              <div className="overflow-hidden rounded-xl border border-border/60 bg-card">
                {showcaseSlides.map((slide) => {
                  const isActive = slide.id === activeSlide.id
                  return (
                    <div
                      key={slide.id}
                      className={isActive ? 'block' : 'hidden'}
                      aria-hidden={!isActive}
                    >
                      <Image
                        src={slide.lightSrc}
                        alt={`${slide.alt}（亮色模式）`}
                        width={slide.width}
                        height={slide.height}
                        className="w-full h-auto block dark:hidden"
                        priority={slide.id === 'lcsc'}
                      />
                      <Image
                        src={slide.darkSrc}
                        alt={`${slide.alt}（暗色模式）`}
                        width={slide.width}
                        height={slide.height}
                        className="w-full h-auto hidden dark:block"
                        priority={slide.id === 'lcsc'}
                      />
                    </div>
                  )
                })}
              </div>

              {/* Caption Strip */}
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-2 pb-0.5 text-xs text-muted-foreground">
                <span>{activeSlide.caption}</span>
                <span className="font-mono text-[11px] opacity-80">
                  Real UI Capture · 跟随页面明暗模式自动切换
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
