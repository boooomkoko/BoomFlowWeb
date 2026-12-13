"use client"

import { Download, Star, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { GitHubIcon } from '@/components/github-icon'
import { GITHUB_REPO_URL, useLatestGithubRelease } from '@/lib/github-release'

export function CTASection() {
  const release = useLatestGithubRelease()

  return (
    <section className="py-20 lg:py-28 bg-muted/60 border-y border-border/50">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="text-center space-y-8">
            {/* Badge and Highlights */}
            <div className="flex flex-col items-center gap-3.5">
              <Badge variant="outline" className="rounded-full px-3.5 py-1 flex items-center gap-2 bg-background/70">
                <Sparkles className="size-3.5 text-primary" />
                <span>开源免费 · 开箱即用</span>
              </Badge>

              <div className="text-muted-foreground flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-sm">
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-emerald-500" />
                  MIT 协议开源
                </span>
                <Separator orientation="vertical" className="!h-4 hidden sm:block" />
                <span>SPB 16.6 – 24.1 全支持</span>
                <Separator orientation="vertical" className="!h-4 hidden sm:block" />
                <span>21 款内置工具</span>
                <Separator orientation="vertical" className="!h-4 hidden sm:block" />
                <span>免装 Node.js / Python</span>
              </div>
            </div>

            {/* Main Content */}
            <div className="space-y-4">
              <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-5xl">
                立即升级你的
                <span className="relative inline-block mx-2">
                  <span className="bg-gradient-to-r from-primary via-primary/80 to-primary/55 bg-clip-text text-transparent">
                    Cadence 工作流
                  </span>
                  <span className="absolute start-0 -bottom-1.5 h-1 w-full rounded-full bg-primary/25" />
                </span>
              </h2>

              <p className="text-muted-foreground mx-auto max-w-2xl text-base sm:text-lg text-balance leading-relaxed">
                一键安装，自动识别本机 Cadence SPB 16.6 – 24.1 路径并配置桥接；支持国内主源高速 OTA 与 GitHub Releases 自动回退，内置大厂级制板工艺图与四大宽屏工作台。
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col justify-center gap-3.5 sm:flex-row sm:gap-4 pt-2">
              <Button
                size="lg"
                className="cursor-pointer h-12 px-8 text-base font-medium gap-2 shadow-md shadow-primary/15"
                asChild
              >
                <a
                  href={release.downloadUrl}
                  target={release.isDirectDownload ? undefined : '_blank'}
                  rel={release.isDirectDownload ? undefined : 'noopener noreferrer'}
                >
                  <Download className="size-4" />
                  <span>{release.tag ? `下载最新版 ${release.tag}` : '立即免费下载'}</span>
                </a>
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="cursor-pointer h-12 px-8 text-base font-medium gap-2 bg-background/80"
                asChild
              >
                <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer">
                  <GitHubIcon className="size-4" />
                  <span>在 GitHub 点个 Star</span>
                  <Star className="size-3.5 text-amber-500 fill-amber-500" />
                </a>
              </Button>
            </div>

            {/* Trust Indicators */}
            <div className="text-muted-foreground flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-sm pt-2">
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-emerald-500" />
                <span>国内高速 OTA + GitHub 自动回退</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-blue-500" />
                <span>纯本地 127.0.0.1 + HMAC 鉴权</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-violet-500" />
                <span>支持企业私有化部署 OTA</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
