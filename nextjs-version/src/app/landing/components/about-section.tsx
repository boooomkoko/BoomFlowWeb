"use client"

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { CardDecorator } from '@/components/ui/card-decorator'
import { Layers, ShieldAlert, Plug, ShieldCheck } from 'lucide-react'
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
    icon: Layers,
    title: 'SPB 16.6 – 24.1 多版本隔离',
    description:
      '自动探测 SPB_16.6 至 24.1 全部版本；隔离跨版本 PATH / pcbenv / License 缓存与 ads_sdart 污染，为 16.6 自动补齐 step pkg map 3D 绑定。',
  },
  {
    icon: ShieldAlert,
    title: '企业加密兼容 & 布局护盾',
    description:
      '立创建库、封装库工作台与 iBOM / PCB Diff 全线内置透明加密环境兼容模式；AllegroUiStateGuard 注册表护盾确保批处理绝不冲掉停靠面板。',
  },
  {
    icon: Plug,
    title: '零依赖 Go 桥接 & 实时事件流',
    description:
      '单文件纯 Go 桥接免装 Node.js / Python；支持 Allegro 多实例端口池、127.0.0.1 + HMAC-SHA256 双向鉴权、双端 EventHub 推送与启动看门狗。',
  },
  {
    icon: ShieldCheck,
    title: '全明文开源 · 双源高速 OTA',
    description:
      '前端、Rust、Go 与全部 SKILL / Tcl 脚本完全明文开源；国内主源高速 OTA + GitHub 自动回退 + SHA-256 缓存复用，并保留内网私有化控制台。',
  },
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
            不止能用，更经得起真实企业工程环境考验
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            告别手动拼贴 10 层 HDI 制板工艺图、肉眼比对 PCB 改版差异、封装库无缩略图难体检、多版本 DLL 冲突与加密机崩溃，用窄边栏 ↔ 宽屏双态桌面工作台把精力还给电路与布局设计。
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
                  <p className="text-muted-foreground mt-2.5 text-sm leading-relaxed">
                    {value.description}
                  </p>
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
