"use client"

import {
  ArrowRight,
  Image as ImageIcon,
  Crosshair,
  Circle,
  Layers,
  FileSpreadsheet,
  Search,
  Hash,
  ArrowRightLeft,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Image3D } from '@/components/image-3d'

const smoothScrollTo = (targetId: string) => {
  const element = document.querySelector(targetId)
  if (element) {
    element.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }
}

const mainFeatures = [
  {
    icon: ImageIcon,
    title: '丝印中文字体 / BMP 导入',
    description: '支持 Windows 系统字体、镜像放置与负片模式，一键以位图转 Shape 落板。'
  },
  {
    icon: Crosshair,
    title: '自动过孔放置',
    description: '按网络规则批量自动打孔，告别繁琐的手动重复操作。'
  },
  {
    icon: Circle,
    title: '焊盘与封装导出',
    description: '快速生成自定义焊盘定义，支持一键导出板内封装与符号。'
  },
  {
    icon: Layers,
    title: '快捷格点与铜皮工具',
    description: '常用格点快速切换、动态铜皮添加与一键批量导出生产文件。'
  }
]

const secondaryFeatures = [
  {
    icon: FileSpreadsheet,
    title: 'BOM 读取与导出',
    description: '直连运行中的 OrCAD Capture，实时提取并导出标准物料清单。'
  },
  {
    icon: Search,
    title: '元件库搜索与放置',
    description: '从共享元器件库快速检索参数，一键回填并放置到原理图。'
  },
  {
    icon: Hash,
    title: '按页位号重标注',
    description: '支持原理图分页规则批量重排位号，大工程也能稳定定位。'
  },
  {
    icon: ArrowRightLeft,
    title: '跨页连接与 DNP 标记',
    description: '批量生成 Off-Page 连接器，快速为选中器件标记 DNP / NC 状态。'
  }
]

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 sm:py-28 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center mb-16 sm:mb-20">
          <Badge variant="outline" className="mb-4 rounded-full px-3.5 py-1">
            核心功能
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            为 Cadence 用户量身打造的工具集
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            覆盖 Allegro PCB Layout 与 OrCAD Capture 原理图两大高频场景，全部通过原生本地桥接即时生效。
          </p>
        </div>

        {/* First Feature Section: Allegro */}
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-12 xl:gap-16 mb-24">
          <Image3D
            lightSrc="/BoomFlow_Light_Allegro.png"
            darkSrc="/BoomFlow_Dark_Allegro.png"
            alt="BoomFlow Allegro 自动化工具界面"
            direction="left"
          />

          <div className="space-y-6">
            <div className="space-y-3">
              <Badge variant="secondary" className="rounded-full px-3 py-0.5 text-xs font-medium">
                Allegro PCB Editor
              </Badge>
              <h3 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
                Allegro 布局布线自动化工具
              </h3>
              <p className="text-muted-foreground text-base leading-relaxed text-pretty">
                针对 Allegro PCB Editor 中的高频痛点，提供可视化参数配置与一键落板，省去反复切菜单与敲命令的时间。
              </p>
            </div>

            <ul className="grid gap-3.5 sm:grid-cols-2">
              {mainFeatures.map((feature, index) => (
                <li
                  key={index}
                  className="group rounded-xl border border-border/60 bg-background/70 p-4 transition-all duration-200 hover:border-primary/30 hover:bg-background hover:shadow-xs"
                >
                  <div className="mb-2.5 flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <feature.icon className="size-4.5" aria-hidden="true" />
                  </div>
                  <h4 className="text-foreground font-semibold text-sm">{feature.title}</h4>
                  <p className="text-muted-foreground mt-1 text-xs sm:text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </li>
              ))}
            </ul>

            <div className="pt-1">
              <Button
                size="lg"
                className="cursor-pointer gap-2"
                onClick={(e) => {
                  e.preventDefault()
                  smoothScrollTo('#pricing')
                }}
              >
                <span>下载体验</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>

        {/* Second Feature Section: Capture */}
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-12 xl:gap-16">
          <div className="space-y-6 order-2 lg:order-1">
            <div className="space-y-3">
              <Badge variant="secondary" className="rounded-full px-3 py-0.5 text-xs font-medium">
                OrCAD Capture CIS
              </Badge>
              <h3 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
                Capture 原理图效率助手
              </h3>
              <p className="text-muted-foreground text-base leading-relaxed text-pretty">
                直连 OrCAD Capture 原理图实例，支持多工程切换，轻松搞定 BOM 整理、跨页连接与位号重标注。
              </p>
            </div>

            <ul className="grid gap-3.5 sm:grid-cols-2">
              {secondaryFeatures.map((feature, index) => (
                <li
                  key={index}
                  className="group rounded-xl border border-border/60 bg-background/70 p-4 transition-all duration-200 hover:border-primary/30 hover:bg-background hover:shadow-xs"
                >
                  <div className="mb-2.5 flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <feature.icon className="size-4.5" aria-hidden="true" />
                  </div>
                  <h4 className="text-foreground font-semibold text-sm">{feature.title}</h4>
                  <p className="text-muted-foreground mt-1 text-xs sm:text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </li>
              ))}
            </ul>

            <div className="pt-1">
              <Button
                size="lg"
                className="cursor-pointer gap-2"
                onClick={(e) => {
                  e.preventDefault()
                  smoothScrollTo('#pricing')
                }}
              >
                <span>下载体验</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <Image3D
            lightSrc="/BoomFlow_Light_Capture.png"
            darkSrc="/BoomFlow_Dark_Capture.png"
            alt="BoomFlow Capture 原理图辅助工具界面"
            direction="right"
            className="order-1 lg:order-2"
          />
        </div>
      </div>
    </section>
  )
}
