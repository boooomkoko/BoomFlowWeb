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
      '自动探测 SPB_16.6 / OrCAD_16.6 至 24.1 全部版本；按 PE 位数自动配对 32/64 位 Tcl 与动态适配 olb.xsd，彻底告别 0xC000007B。',
  },
  {
    icon: ShieldAlert,
    title: '企业加密兼容 & 布局护盾',
    description:
      '立创导出内置「透明加密环境兼容模式」告别 DLP 拦截崩溃；AllegroUiStateGuard 注册表护盾确保批处理绝不冲掉停靠面板。',
  },
  {
    icon: Plug,
    title: '零依赖纯 Go 原生通信',
    description:
      '内置单文件 Go 桥接服务端，免装 Node.js / Python；支持 Allegro 多实例端口池自动发现与 127.0.0.1 + HMAC-SHA256 双向鉴权。',
  },
  {
    icon: ShieldCheck,
    title: '全明文开源 · 支持私有 OTA',
    description:
      '前端、Rust、Go 与全部 SKILL / Tcl 脚本完全明文开源无加密壳；默认走 GitHub Releases 签名自动更新，也保留完整自托管 OTA 后端。',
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
            告别零散难维护的 SKILL / Tcl 命令行脚本、3D 模型印 Logo、多版本 DLL 冲突与加密机崩溃，用现代 380px 贴边工作台把精力还给真正有价值的电路与布局设计。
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
