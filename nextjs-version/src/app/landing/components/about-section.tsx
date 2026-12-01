"use client"

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { CardDecorator } from '@/components/ui/card-decorator'
import { Code, Workflow, Plug, ShieldCheck } from 'lucide-react'
import { GitHubIcon } from '@/components/github-icon'
import { GITHUB_REPO_URL } from '@/lib/github-release'

const smoothScrollTo = (targetId: string) => {
  const element = document.querySelector(targetId)
  if (element) {
    element.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }
}

const values = [
  {
    icon: Code,
    title: '深度适配 Cadence',
    description: '每个工具都源自真实硬件工程痛点，深度适配 OrCAD Capture 与 Allegro PCB 工作流。'
  },
  {
    icon: Workflow,
    title: '重复操作一键化',
    description: '丝印中文字体导入、批量过孔、跨页连接器、BOM 导出等高频操作全部自动化。'
  },
  {
    icon: Plug,
    title: '零依赖原生通信',
    description: '内置纯 Go 原生 TCP 桥接服务，免装 Node.js，通过本地 HMAC 认证与运行中实例实时交互。'
  },
  {
    icon: ShieldCheck,
    title: '开源透明 · 可私有部署',
    description: 'MIT 协议托管于 GitHub，支持 GitHub Releases 签名自动更新，也保留完整自托管 OTA 后端。'
  }
]

export function AboutSection() {
  return (
    <section id="about" className="py-20 sm:py-28">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center mb-14">
          <Badge variant="outline" className="mb-4 rounded-full px-3.5 py-1">
            为什么选择 BoomFlow
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            为硬件与 PCB 工程师而生
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            告别零散难维护的 SKILL/Tcl 命令行脚本，用现代桌面交互与透明开源架构，把精力留给真正有价值的电路与布局设计。
          </p>
        </div>

        {/* Values Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {values.map((value, index) => (
            <Card
              key={index}
              className="group border-border/70 shadow-xs py-2 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-md"
            >
              <CardContent className="p-6 sm:p-7">
                <div className="flex flex-col items-center text-center">
                  <CardDecorator>
                    <value.icon className="h-6 w-6" aria-hidden />
                  </CardDecorator>
                  <h3 className="mt-5 font-semibold text-base text-balance">{value.title}</h3>
                  <p className="text-muted-foreground mt-2.5 text-sm leading-relaxed">{value.description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Call to Action */}
        <div className="mt-12 flex flex-col sm:flex-row gap-3.5 justify-center">
          <Button
            size="lg"
            className="cursor-pointer px-7"
            onClick={(e) => {
              e.preventDefault()
              smoothScrollTo('#pricing')
            }}
          >
            前往下载
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="cursor-pointer px-7 gap-2"
            asChild
          >
            <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer">
              <GitHubIcon className="h-4 w-4" />
              <span>浏览 GitHub 源码</span>
            </a>
          </Button>
        </div>
      </div>
    </section>
  )
}
