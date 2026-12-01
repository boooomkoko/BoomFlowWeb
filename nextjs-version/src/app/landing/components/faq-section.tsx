"use client"

import { CircleHelp, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { GITHUB_ISSUES_URL } from '@/lib/github-release'

type FaqItem = {
  value: string
  question: string
  answer: string
}

const faqItems: FaqItem[] = [
  {
    value: 'item-1',
    question: 'BoomFlow 是完全免费且开源的吗？',
    answer:
      '是的。BoomFlow 已采用 MIT 协议在 GitHub 完全开源，全部工具永久免费、无任何付费墙或功能限制，也欢迎提交 PR 一起共建。',
  },
  {
    value: 'item-2',
    question: '需要额外安装 Node.js 或 Python 环境吗？',
    answer:
      '不需要。BoomFlow 已内置纯 Go 标准库编译的零依赖原生桥接程序（boomflow_bridge_server.exe），下载安装包安装后即可直接与 Allegro 和 OrCAD Capture 通信，终端电脑无需安装 Node.js、Python 或任何额外运行时。',
  },
  {
    value: 'item-3',
    question: '支持哪些 Cadence SPB 版本与操作系统？',
    answer:
      '支持 Windows 10 / 11（64 位）系统上的主流 Cadence SPB 版本（包括 OrCAD Capture 与 Allegro PCB Editor 17.2、17.4、22.1、23.1、24.1 等）。安装后可在设置页一键自动探测路径并完成桥接注入。',
  },
  {
    value: 'item-4',
    question: '如何更新 BoomFlow？支持企业内网私有部署更新吗？',
    answer:
      '客户端内置 Tauri v2 官方更新器，默认自动检测 GitHub Releases 的签名更新包（校验 minisign 公钥，防止篡改），下载完成后点击「应用并重启」即可升级。同时仓库完整保留了 Backend/ Go OTA 后端与部署文档，企业团队可轻松切换至自有内网服务器。',
  },
  {
    value: 'item-5',
    question: 'BoomFlow 会上传我的原理图或 PCB 设计文件吗？',
    answer:
      '绝不会。所有与 OrCAD Capture 和 Allegro 的通信均在你的本机 127.0.0.1 通过 HMAC-SHA256 认证完成，设计数据全程留在本地；开源版本默认关闭启动统计遥测，仅在检查 GitHub Releases 更新时发起只读请求。',
  },
  {
    value: 'item-6',
    question: '遇到问题或想新增某个 EDA 小工具怎么办？',
    answer:
      '非常欢迎反馈！你可以直接在 GitHub 仓库提交 Issue 描述使用场景或报错日志，也可以扫码加入微信/QQ 用户交流群直接和作者及其他硬件工程师讨论。',
  },
]

const FaqSection = () => {
  return (
    <section id="faq" className="py-20 sm:py-28">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center mb-14">
          <Badge variant="outline" className="mb-4 rounded-full px-3.5 py-1">
            常见问题
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            常见问题解答
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            关于 BoomFlow 的开源协议、环境依赖、安全隐私与更新方式，这里都有清晰解答。
          </p>
        </div>

        {/* FAQ Content */}
        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="space-y-3.5">
            {faqItems.map((item) => (
              <AccordionItem
                key={item.value}
                value={item.value}
                className="rounded-xl !border border-border/70 bg-card/60 px-1 transition-colors data-[state=open]:bg-card data-[state=open]:shadow-xs"
              >
                <AccordionTrigger className="cursor-pointer items-center gap-4 rounded-none bg-transparent py-4 px-4 hover:no-underline">
                  <div className="flex items-center gap-3.5">
                    <div className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-lg">
                      <CircleHelp className="size-4.5" />
                    </div>
                    <span className="text-start font-semibold text-sm sm:text-base">{item.question}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4 pt-1 text-sm text-muted-foreground leading-relaxed pl-[3.75rem]">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          {/* Bottom Support CTA */}
          <div className="text-center mt-12 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button className="cursor-pointer gap-1.5" asChild>
              <a href={GITHUB_ISSUES_URL} target="_blank" rel="noopener noreferrer">
                <span>在 GitHub 提交 Issue</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Button>
            <Button variant="outline" className="cursor-pointer" asChild>
              <a href="#contact">加入交流群咨询</a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export { FaqSection }
