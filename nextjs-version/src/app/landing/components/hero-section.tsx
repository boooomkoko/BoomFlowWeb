"use client"

import { useState } from 'react'
import Image from 'next/image'
import {
  ArrowRight,
  Bot,
  Cpu,
  Download,
  Expand,
  FileDown,
  LayoutGrid,
  Palette,
  Sparkles,
  Star,
  Wrench,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
  id: 'fab' | 'workbenches' | 'lcsc' | 'tools' | 'themes'
  label: string
  shortLabel: string
  badge?: string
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
    id: 'fab',
    label: 'Gerber V2 & 制板工艺图',
    shortLabel: '制板工艺图',
    badge: 'New',
    icon: FileDown,
    caption:
      '10L HDI 实板直出：自适应工程图框 · 三色实心 Shape 叠层/叠孔图 · 21 组钻孔均衡排布 · 矢量 FAB_DRAWING.pdf',
    lightSrc: '/showcase/fab-light.png',
    darkSrc: '/showcase/fab-dark.png',
    width: 2560,
    height: 1520,
    alt: 'BoomFlow v0.3.10 Gerber 一键导出工作台 V2 与 10 层 HDI 实板矢量制板工艺图',
  },
  {
    id: 'workbenches',
    label: '四大宽屏工程工作台',
    shortLabel: '工程工作台',
    badge: 'New',
    icon: LayoutGrid,
    caption:
      '封装库工作台（.dra/.psm 缩略图 + 叠图体检）· 交互位号图 iBOM · PCB 全层对比 · Capture 属性管理 & 真 .xlsx BOM',
    lightSrc: '/showcase/workbenches-light.png',
    darkSrc: '/showcase/workbenches-dark.png',
    width: 2560,
    height: 1792,
    alt: 'BoomFlow 四大宽屏工程工作台实机预览：封装库工作台、iBOM、PCB 全层对比、Capture 属性管理与 BOM',
  },
  {
    id: 'lcsc',
    label: '立创一键建库 · 四宫格',
    shortLabel: '立创建库',
    icon: Cpu,
    caption:
      'SY8368 四宫格预览 · 100 mil 网格严格对齐 · 停产料号召回 · SPB 16.6 3D 绑定与纯 Rust STEP 去标',
    lightSrc: '/showcase/lcsc-light.png',
    darkSrc: '/showcase/lcsc-dark.png',
    width: 2400,
    height: 1696,
    alt: 'BoomFlow 立创商城一键建库宽屏双栏四宫格实机预览',
  },
  {
    id: 'tools',
    label: '高频板级细节工具',
    shortLabel: '板级工具',
    icon: Wrench,
    caption:
      '差分过孔挖空 · 焊盘四角挖空 · ENV 快捷键热生效 · PCB 配色复用（6 套校准主题）· 封装库路径管理',
    lightSrc: '/showcase/tools-light.png',
    darkSrc: '/showcase/tools-dark.png',
    width: 2560,
    height: 1712,
    alt: 'BoomFlow 高频板级效率工具实机界面预览',
  },
  {
    id: 'themes',
    label: '多版本隔离 & 6 套主题',
    shortLabel: '主题与多版本',
    icon: Palette,
    caption:
      'SPB 16.6 – 24.1 多版本全局隔离 · Lyra 0px 工业直角 / Nova / Maia · 企业透明加密兼容与布局护盾',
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
  const [activeSlideId, setActiveSlideId] = useState<ShowcaseSlide['id']>('fab')
  const [zoomOpen, setZoomOpen] = useState(false)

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
          {/* Open-Source & v0.3.10 Announcement Pill */}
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
                <span>MIT 开源 · Gerber 制板工艺图 + 四大宽屏工程工作台</span>
                {release.tag && (
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold font-mono text-foreground">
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
            打造的窄边栏 ↔ 宽屏双态桌面工作台。内置 Gerber V2 与大厂级制板工艺图、封装库工作台、iBOM、PCB 全层对比与立创一键建库等 21 款工具，零 Node.js / Python 依赖。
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
            <span className="font-medium text-foreground/90">21 款内置工具</span>
            <span className="text-border">•</span>
            <span>零 Node.js / Python 依赖</span>
            <span className="text-border">•</span>
            <span>{release.fileSizeText ? `安装包 ${release.fileSizeText}` : '国内 OTA 高速直链'}</span>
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

        {/* Interactive Real-UI Showcase Stage (5 Slides + Click-to-Zoom Lightbox) */}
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
                  className={`cursor-pointer inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'border-primary/50 bg-primary text-primary-foreground shadow-sm'
                      : 'border-border/80 bg-background/80 text-muted-foreground hover:border-foreground/30 hover:text-foreground'
                  }`}
                >
                  <Icon className="size-3.5 shrink-0" />
                  <span className="hidden md:inline">{slide.label}</span>
                  <span className="md:hidden">{slide.shortLabel}</span>
                  {slide.badge && (
                    <span
                      className={`rounded-full px-1.5 py-0 text-[10px] font-mono font-semibold leading-4 ${
                        isActive
                          ? 'bg-primary-foreground/20 text-primary-foreground'
                          : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {slide.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </div>

          <div className="relative group">
            {/* Soft ambient glow behind showcase */}
            <div className="pointer-events-none absolute -inset-x-6 -top-8 bottom-8 bg-gradient-to-b from-primary/20 via-primary/10 to-transparent rounded-full blur-3xl opacity-70" />

            <div className="relative rounded-2xl border border-border/80 bg-muted/40 p-2 sm:p-3 shadow-2xl shadow-foreground/10 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label={`放大查看 ${activeSlide.label}`}
                className="relative block w-full text-left overflow-hidden rounded-xl border border-border/60 bg-card cursor-zoom-in"
              >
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
                        priority={slide.id === 'fab'}
                      />
                      <Image
                        src={slide.darkSrc}
                        alt={`${slide.alt}（暗色模式）`}
                        width={slide.width}
                        height={slide.height}
                        className="w-full h-auto hidden dark:block"
                        priority={slide.id === 'fab'}
                      />
                    </div>
                  )
                })}
                <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/85 px-3 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur-md opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  <Expand className="size-3.5" />
                  <span>点击放大查看原图</span>
                </span>
              </button>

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

      {/* Hero Full-Resolution Lightbox */}
      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="sm:max-w-6xl w-[calc(100%-1.5rem)] p-4 sm:p-6 max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base sm:text-lg pr-8">{activeSlide.label}</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              {activeSlide.caption}
            </DialogDescription>
          </DialogHeader>
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <Image
              src={activeSlide.lightSrc}
              alt={`${activeSlide.alt}（亮色原图）`}
              width={activeSlide.width}
              height={activeSlide.height}
              className="block w-full h-auto dark:hidden"
            />
            <Image
              src={activeSlide.darkSrc}
              alt={`${activeSlide.alt}（暗色原图）`}
              width={activeSlide.width}
              height={activeSlide.height}
              className="hidden w-full h-auto dark:block"
            />
          </div>
        </DialogContent>
      </Dialog>
    </section>
  )
}
