"use client"

import {
  ArrowRight,
  Image,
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
    icon: Image,
    title: '丝印导入工具',
    description: '将丝印文字以 BMP 图形方式导入 Allegro。'
  },
  {
    icon: Crosshair,
    title: '自动过孔放置',
    description: '一键为网络自动放置过孔，省去手动操作。'
  },
  {
    icon: Circle,
    title: '焊盘创建工具',
    description: '快速创建自定义焊盘定义。'
  },
  {
    icon: Layers,
    title: '动态铜皮添加',
    description: '为 PCB 添加动态铜皮形状。'
  }
]

const secondaryFeatures = [
  {
    icon: FileSpreadsheet,
    title: 'BOM 导出',
    description: '从 OrCAD Capture 读取并导出物料清单。'
  },
  {
    icon: Search,
    title: '元件库搜索',
    description: '从共享元件库中搜索并放置元件。'
  },
  {
    icon: Hash,
    title: '位号重标注',
    description: '按原理图页面重新标注位号。'
  },
  {
    icon: ArrowRightLeft,
    title: 'Off-Page 连接器',
    description: '为选中网络批量添加 off-page connector 或网络标签。'
  }
]

export function FeaturesSection() {
  return (
    <section id="features" className="py-24 sm:py-32 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center mb-16">
          <Badge variant="outline" className="mb-4">核心功能</Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            为 Cadence 用户量身打造的工具集
          </h2>
          <p className="text-lg text-muted-foreground">
            BoomFlow 提供 Allegro 和 Capture 两大类自动化工具，覆盖 PCB 设计全流程中的常见需求。
          </p>
        </div>

        {/* First Feature Section */}
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-8 xl:gap-16 mb-24">
          {/* Left Image */}
          <Image3D
            lightSrc="/BoomFlow_Light_Allegro.png"
            darkSrc="/BoomFlow_Dark_Allegro.png"
            alt="Analytics dashboard"
            direction="left"
          />
          {/* Right Content */}
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                Allegro 自动化工具
              </h3>
              <p className="text-muted-foreground text-base text-pretty">
                针对 Allegro PCB Editor 的常用操作，提供一键式自动化解决方案，大幅提升布局布线效率。
              </p>
            </div>

            <ul className="grid gap-4 sm:grid-cols-2">
              {mainFeatures.map((feature, index) => (
                <li key={index} className="group hover:bg-accent/5 flex items-start gap-3 p-2 rounded-lg transition-colors">
                  <div className="mt-0.5 flex shrink-0 items-center justify-center">
                    <feature.icon className="size-5 text-primary" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-foreground font-medium">{feature.title}</h3>
                    <p className="text-muted-foreground mt-1 text-sm">{feature.description}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex flex-col sm:flex-row gap-4 pe-4 pt-2">
              <Button
                size="lg"
                className="cursor-pointer"
                onClick={(e) => {
                  e.preventDefault()
                  smoothScrollTo('#pricing')
                }}
              >
                下载
                <ArrowRight className="ms-2 size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>

        {/* Second Feature Section - Flipped Layout */}
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-8 xl:gap-16">
          {/* Left Content */}
          <div className="space-y-6 order-2 lg:order-1">
            <div className="space-y-4">
              <h3 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                Capture 辅助工具
              </h3>
              <p className="text-muted-foreground text-base text-pretty">
                为 OrCAD Capture 原理图设计提供一系列辅助工具，简化 BOM 管理、元件放置和标注等日常工作。
              </p>
            </div>

            <ul className="grid gap-4 sm:grid-cols-2">
              {secondaryFeatures.map((feature, index) => (
                <li key={index} className="group hover:bg-accent/5 flex items-start gap-3 p-2 rounded-lg transition-colors">
                  <div className="mt-0.5 flex shrink-0 items-center justify-center">
                    <feature.icon className="size-5 text-primary" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-foreground font-medium">{feature.title}</h3>
                    <p className="text-muted-foreground mt-1 text-sm">{feature.description}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex flex-col sm:flex-row gap-4 pe-4 pt-2">
              <Button
                size="lg"
                className="cursor-pointer"
                onClick={(e) => {
                  e.preventDefault()
                  smoothScrollTo('#pricing')
                }}
              >
                下载
                <ArrowRight className="ms-2 size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>

          {/* Right Image */}
          <Image3D
            lightSrc="/BoomFlow_Light_Capture.png"
            darkSrc="/BoomFlow_Dark_Capture.png"
            alt="Performance dashboard"
            direction="right"
            className="order-1 lg:order-2"
          />
        </div>
      </div>
    </section>
  )
}
