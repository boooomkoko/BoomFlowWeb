"use client"

import { useState } from 'react'
import Link from 'next/link'
import { Download, Menu, Settings, X, Moon, Sun, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from '@/components/ui/navigation-menu'
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet'
import { Logo } from '@/components/logo'
import { GitHubIcon } from '@/components/github-icon'
import { ModeToggle } from '@/components/mode-toggle'
import { useTheme } from '@/hooks/use-theme'
import { GITHUB_REPO_URL, useLatestGithubRelease } from '@/lib/github-release'

const navigationItems = [
  { name: '首页', href: '#hero' },
  { name: '核心亮点', href: '#features' },
  { name: '21 款工具', href: '#toolbox' },
  { name: 'MCP 生态', href: '#mcp' },
  { name: '下载', href: '#pricing' },
  { name: '常见问题', href: '#faq' },
]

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

export function LandingNavbar({ onSettingsClick }: { onSettingsClick?: () => void }) {
  const [isOpen, setIsOpen] = useState(false)
  const { setTheme, theme } = useTheme()
  const release = useLatestGithubRelease()

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/65">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <Link
            href="#hero"
            className="flex items-center gap-2.5 cursor-pointer group"
            onClick={(e) => {
              e.preventDefault()
              smoothScrollTo('#hero')
            }}
          >
            <Logo size={30} className="transition-transform duration-300 group-hover:scale-105" />
            <span className="font-bold text-base tracking-tight">BoomFlow</span>
          </Link>
          <Badge variant="secondary" className="hidden sm:inline-flex text-[11px] font-medium px-2 py-0.5 rounded-full">
            MIT 开源
          </Badge>
        </div>

        {/* Desktop Navigation */}
        <NavigationMenu className="hidden lg:flex">
          <NavigationMenuList className="gap-1">
            {navigationItems.map((item) => (
              <NavigationMenuItem key={item.name}>
                <NavigationMenuLink
                  href={item.href}
                  className="group inline-flex h-9 w-max items-center justify-center rounded-md px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground focus:text-foreground focus:outline-none cursor-pointer"
                  onClick={(e: React.MouseEvent) => {
                    e.preventDefault()
                    smoothScrollTo(item.href)
                  }}
                >
                  {item.name}
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>

        {/* Desktop CTA */}
        <div className="hidden lg:flex items-center gap-2">
          <Button variant="ghost" size="sm" asChild className="cursor-pointer gap-1.5 text-muted-foreground hover:text-foreground">
            <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer">
              <GitHubIcon className="h-4 w-4" />
              <span>GitHub</span>
              {release.stars !== null && release.stars > 0 && (
                <span className="ml-0.5 inline-flex items-center gap-0.5 rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-medium text-foreground">
                  <Star className="h-2.5 w-2.5 fill-current" />
                  {release.stars}
                </span>
              )}
            </a>
          </Button>
          <ModeToggle variant="ghost" />
          <Button variant="ghost" size="icon" onClick={onSettingsClick} className="cursor-pointer" aria-label="自定义主题">
            <Settings className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            className="cursor-pointer gap-1.5 px-4 shadow-xs"
            onClick={(e) => {
              e.preventDefault()
              smoothScrollTo('#pricing')
            }}
          >
            <Download className="h-4 w-4" />
            <span>免费下载</span>
          </Button>
        </div>

        {/* Mobile Menu */}
        <div className="flex lg:hidden items-center gap-1">
          <Button variant="ghost" size="icon" asChild className="cursor-pointer" aria-label="GitHub 仓库">
            <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer">
              <GitHubIcon className="h-4 w-4" />
            </a>
          </Button>
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="cursor-pointer">
                <Menu className="h-5 w-5" />
                <span className="sr-only">切换导航菜单</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:w-[380px] p-0 gap-0 [&>button]:hidden overflow-hidden flex flex-col">
              <div className="flex flex-col h-full">
                {/* Header */}
                <SheetHeader className="space-y-0 p-4 pb-3 border-b">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Logo size={16} />
                    </div>
                    <SheetTitle className="text-lg font-semibold">BoomFlow</SheetTitle>
                    <div className="ml-auto flex items-center gap-1.5">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setTheme(theme === "light" ? "dark" : "light")}
                        className="cursor-pointer h-8 w-8"
                      >
                        <Moon className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                        <Sun className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => { setIsOpen(false); onSettingsClick?.() }} className="cursor-pointer h-8 w-8">
                        <Settings className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="cursor-pointer h-8 w-8">
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </SheetHeader>

                {/* Navigation Links */}
                <div className="flex-1 overflow-y-auto">
                  <nav className="p-5 space-y-1">
                    {navigationItems.map((item) => (
                      <a
                        key={item.name}
                        href={item.href}
                        className="flex items-center px-4 py-3 text-base font-medium rounded-lg transition-colors hover:bg-accent hover:text-accent-foreground cursor-pointer"
                        onClick={(e) => {
                          setIsOpen(false)
                          if (item.href.startsWith('#')) {
                            e.preventDefault()
                            setTimeout(() => smoothScrollTo(item.href), 100)
                          }
                        }}
                      >
                        {item.name}
                      </a>
                    ))}
                  </nav>
                </div>

                {/* Footer Actions */}
                <div className="border-t p-5 space-y-3">
                  <Button size="lg" className="w-full cursor-pointer gap-2" asChild>
                    <a
                      href="#pricing"
                      onClick={(e) => {
                        setIsOpen(false)
                        e.preventDefault()
                        setTimeout(() => smoothScrollTo('#pricing'), 100)
                      }}
                    >
                      <Download className="h-4 w-4" />
                      <span>免费下载 Windows 版</span>
                    </a>
                  </Button>
                  <Button size="lg" variant="outline" className="w-full cursor-pointer gap-2" asChild>
                    <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer">
                      <GitHubIcon className="h-4 w-4" />
                      <span>访问 GitHub 仓库</span>
                    </a>
                  </Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
