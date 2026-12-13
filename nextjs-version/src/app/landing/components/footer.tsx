"use client"

import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/logo'
import { GitHubIcon } from '@/components/github-icon'
import { Heart, Star, ExternalLink } from 'lucide-react'
import {
  GITHUB_ISSUES_URL,
  GITHUB_LICENSE_URL,
  GITHUB_MCP_REPO_URL,
  GITHUB_OTA_DOCS_URL,
  GITHUB_RELEASES_URL,
  GITHUB_REPO,
  GITHUB_REPO_URL,
} from '@/lib/github-release'

const smoothScrollTo = (targetId: string) => {
  if (targetId.startsWith('#')) {
    const element = document.querySelector(targetId)
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }
  }
}

const footerLinks = {
  product: [
    { name: '首页', href: '#hero', external: false },
    { name: '核心亮点', href: '#features', external: false },
    { name: '21 款工具箱', href: '#toolbox', external: false },
    { name: 'MCP 生态', href: '#mcp', external: false },
    { name: '下载安装', href: '#pricing', external: false },
    { name: '常见问题', href: '#faq', external: false },
  ],
  opensource: [
    { name: 'GitHub 源码仓库', href: GITHUB_REPO_URL, external: true },
    { name: 'Releases 更新日志', href: GITHUB_RELEASES_URL, external: true },
    { name: '提交 Issue / 建议', href: GITHUB_ISSUES_URL, external: true },
    { name: 'Cadence MCP 姐妹项目', href: GITHUB_MCP_REPO_URL, external: true },
  ],
  docs: [
    { name: 'OTA 与私有部署文档', href: GITHUB_OTA_DOCS_URL, external: true },
    { name: '用户交流群', href: '#contact', external: false },
    { name: 'MIT License', href: GITHUB_LICENSE_URL, external: true },
  ],
}

export function LandingFooter() {
  return (
    <footer className="border-t bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        {/* Open-Source Star Banner (replaces broken dummy newsletter) */}
        <div className="mb-14 rounded-2xl border border-border/70 bg-muted/40 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left space-y-1.5">
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
              BoomFlow 现已完全开源
            </h3>
            <p className="text-sm sm:text-base text-muted-foreground">
              如果 BoomFlow 帮你的 PCB 设计省下了时间，欢迎去 GitHub 点一颗 Star 支持项目持续更新。
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <Button size="lg" className="cursor-pointer gap-2" asChild>
              <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer">
                <GitHubIcon className="h-4 w-4" />
                <span>Star on GitHub</span>
                <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
              </a>
            </Button>
            <Button size="lg" variant="outline" className="cursor-pointer gap-1.5 bg-background/80" asChild>
              <a href={GITHUB_RELEASES_URL} target="_blank" rel="noopener noreferrer">
                <span>全部发行版</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Button>
          </div>
        </div>

        {/* Main Footer Columns */}
        <div className="grid gap-10 grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand Column */}
          <div className="sm:col-span-2 space-y-4">
            <a
              href="#hero"
              className="inline-flex items-center gap-2.5 cursor-pointer"
              onClick={(e) => {
                e.preventDefault()
                smoothScrollTo('#hero')
              }}
            >
              <Logo size={30} />
              <span className="font-bold text-xl tracking-tight">BoomFlow</span>
            </a>
            <p className="text-sm text-muted-foreground max-w-sm leading-relaxed">
              开源免费的 Cadence SPB 16.6 – 24.1（OrCAD Capture &amp; Allegro PCB）桌面效率工作台。内置 21 款效率工具与纯 Go 零依赖桥接，全明文开源，支持国内高速 OTA 自动更新与私有化部署。
            </p>
            <div className="flex items-center gap-2 pt-1">
              <Button variant="outline" size="sm" className="cursor-pointer gap-1.5" asChild>
                <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer">
                  <GitHubIcon className="h-4 w-4" />
                  <span>{GITHUB_REPO}</span>
                </a>
              </Button>
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="font-semibold text-sm mb-4">产品</h4>
            <ul className="space-y-2.5 text-sm">
              {footerLinks.product.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                    onClick={(e) => {
                      if (link.href.startsWith('#')) {
                        e.preventDefault()
                        smoothScrollTo(link.href)
                      }
                    }}
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Open Source */}
          <div>
            <h4 className="font-semibold text-sm mb-4">开源项目</h4>
            <ul className="space-y-2.5 text-sm">
              {footerLinks.opensource.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <span>{link.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Docs & Legal */}
          <div>
            <h4 className="font-semibold text-sm mb-4">文档与许可</h4>
            <ul className="space-y-2.5 text-sm">
              {footerLinks.docs.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    target={link.external ? '_blank' : undefined}
                    rel={link.external ? 'noopener noreferrer' : undefined}
                    className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                    onClick={(e) => {
                      if (link.href.startsWith('#')) {
                        e.preventDefault()
                        smoothScrollTo(link.href)
                      }
                    }}
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Separator className="my-8" />

        {/* Bottom Footer */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 text-sm text-muted-foreground">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1">
              <span>Made with</span>
              <Heart className="h-3.5 w-3.5 text-red-500 fill-current" />
              <span>by 小佬头</span>
            </span>
            <span>•</span>
            <span>© {new Date().getFullYear()} BoomFlow</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={GITHUB_LICENSE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              MIT License
            </a>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
