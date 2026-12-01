"use client"

import Image from 'next/image'
import { ExternalLink, MessageSquarePlus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { GitHubIcon } from '@/components/github-icon'
import { GITHUB_ISSUES_URL, GITHUB_REPO_URL } from '@/lib/github-release'

export function ContactSection() {
  return (
    <section id="contact" className="py-20 sm:py-28 bg-muted/40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-14">
          <Badge variant="outline" className="mb-4 rounded-full px-3.5 py-1">
            社区与交流
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            加入开源社区与用户交流群
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            扫码添加作者微信（备注「BoomFlow」）或直接加入 QQ 群，与其他硬件工程师交流技巧、反馈 Bug 与讨论新功能。
          </p>
        </div>

        <div className="mx-auto max-w-3xl grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Card className="border-border/70 shadow-sm transition-all duration-300 hover:shadow-md">
            <CardContent className="p-6 flex flex-col items-center gap-5">
              {/* White quiet-zone wrapper ensures scannability in both Light & Dark themes */}
              <div className="w-full h-72 rounded-xl bg-white p-3 border border-border/40 flex items-center justify-center overflow-hidden">
                <Image
                  src="/微信二维码.png"
                  alt="作者微信二维码"
                  width={260}
                  height={260}
                  className="max-h-full w-auto object-contain rounded-md"
                />
              </div>
              <div className="text-center">
                <p className="text-base font-semibold mb-1">添加作者微信</p>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  备注「BoomFlow」，拉你进入微信用户交流群
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/70 shadow-sm transition-all duration-300 hover:shadow-md">
            <CardContent className="p-6 flex flex-col items-center gap-5">
              <div className="w-full h-72 rounded-xl bg-white p-3 border border-border/40 flex items-center justify-center overflow-hidden">
                <Image
                  src="/QQ群.jpg"
                  alt="BoomFlow QQ 用户交流群二维码"
                  width={260}
                  height={260}
                  className="max-h-full w-auto object-contain rounded-md"
                />
              </div>
              <div className="text-center">
                <p className="text-base font-semibold mb-1">QQ 扫码直接入群</p>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  获取更新通知、插件技巧与工程经验分享
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* GitHub Issues & Contributions Strip */}
        <div className="mx-auto max-w-3xl mt-6">
          <Card className="border-border/70 bg-background/80">
            <CardContent className="p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 text-center sm:text-left">
                <div className="hidden sm:flex p-2.5 rounded-xl bg-primary/10 text-primary shrink-0">
                  <GitHubIcon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-sm sm:text-base">遇到 Bug 或想提新工具需求？</p>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                    欢迎直接在 GitHub 提交 Issue 或发起 Pull Request，一起把 BoomFlow 做得更好用。
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <Button size="sm" className="cursor-pointer gap-1.5" asChild>
                  <a href={GITHUB_ISSUES_URL} target="_blank" rel="noopener noreferrer">
                    <MessageSquarePlus className="h-4 w-4" />
                    <span>提交 Issue</span>
                  </a>
                </Button>
                <Button size="sm" variant="outline" className="cursor-pointer gap-1.5" asChild>
                  <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer">
                    <span>GitHub</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
