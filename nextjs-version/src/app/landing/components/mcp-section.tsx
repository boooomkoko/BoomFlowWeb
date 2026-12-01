"use client"

import { useState } from 'react'
import {
  Bot,
  Check,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  PlugZap,
  ShieldCheck,
  Sparkles,
  Star,
  Terminal,
  Wrench,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { GitHubIcon } from '@/components/github-icon'
import {
  GITHUB_MCP_RELEASES_URL,
  GITHUB_MCP_REPO_URL,
  useLatestMcpRelease,
} from '@/lib/github-release'

const mcpCapabilities = [
  {
    icon: Cpu,
    title: '单文件零依赖',
    description: '纯 Go 编译，无需 Node.js / Python，一条 install 命令自动探测 SPB 路径。',
  },
  {
    icon: PlugZap,
    title: 'Capture & Allegro 双向直连',
    description: '同时驱动 OrCAD Capture（Tcl/DBO）与 Allegro（SKILL），支持多工程切换与实时回读。',
  },
  {
    icon: ShieldCheck,
    title: '工程级安全护栏',
    description: '仅监听 127.0.0.1 + HMAC-SHA256 认证，支持 --read-only 只读模式与改前自动备份。',
  },
  {
    icon: Wrench,
    title: '通用 MCP 客户端生态',
    description: '标准 MCP over stdio，开箱即接入 Claude Code、Cursor、Codex、Antigravity 等。',
  },
]

const demoTrace = [
  {
    tool: 'cadence_list_instances',
    detail: '发现 Capture SPB_17.2 (127.0.0.1:18330) · Allegro 17.2 (18350)',
    meta: '2 ms',
  },
  {
    tool: 'capture_backup_design',
    detail: '自动备份目标工程 → RV1126B_SCH.bak.DSN',
    meta: '备份完成',
  },
  {
    tool: 'capture_inspect',
    detail: '读取 90.BTB 页 J1 (104 pins) 并核对 U1000 BGA 球脚定义',
    meta: '发现 2 处错标',
  },
  {
    tool: 'capture_run_script',
    detail: '原位同步修正 J1 Pin 40 / Pin 42，保留其余 102 引脚与封装属性',
    meta: '原位更新',
  },
  {
    tool: 'capture_save_design',
    detail: 'designOK=1 · savedPages=["90.BTB"] · remainingModifiedPages=[]',
    meta: '校验落盘',
  },
]

const supportedClients = [
  'Claude Code',
  'Cursor',
  'Codex',
  'Antigravity',
  'Claude Desktop',
]

const installCmd = 'boomflow-cadence-mcp.exe install'

const mcpConfigJson = `{
  "mcpServers": {
    "boomflow-cadence": {
      "command": "C:\\\\Users\\\\<you>\\\\AppData\\\\Local\\\\boomflow-cadence-mcp\\\\bin\\\\boomflow-cadence-mcp.exe",
      "args": ["serve"]
    }
  }
}`

export function McpSection() {
  const mcpRelease = useLatestMcpRelease()
  const [activeTab, setActiveTab] = useState<'demo' | 'setup'>('demo')
  const [copiedKey, setCopiedKey] = useState<'install' | 'json' | null>(null)

  const handleCopy = (key: 'install' | 'json', text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          setCopiedKey(key)
          setTimeout(() => setCopiedKey(null), 1800)
        })
        .catch(() => {})
    }
  }

  return (
    <section id="mcp" className="py-20 sm:py-28 relative overflow-hidden">
      {/* Subtle radial backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background via-primary/[0.03] to-background" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center mb-14 sm:mb-16">
          <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
            <Badge variant="outline" className="rounded-full px-3.5 py-1 gap-1.5 bg-background/80">
              <Sparkles className="size-3.5 text-primary" />
              <span>AI × EDA 姐妹开源项目</span>
            </Badge>
            <Badge variant="secondary" className="rounded-full font-mono text-xs px-2.5 py-0.5">
              boomflow-cadence-mcp{mcpRelease.tag ? ` · ${mcpRelease.tag}` : ''}
            </Badge>
          </div>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-[2.6rem] leading-tight mb-4 text-balance">
            让 AI Agent 直接操作 OrCAD Capture 与 Allegro
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed text-pretty">
            除了图形桌面端，我们还开源了通用的 <code className="rounded bg-muted px-1.5 py-0.5 text-sm font-mono text-foreground">boomflow-cadence-mcp</code>。
            接上你常用的 AI 编程助手，用自然语言即可巡检原理图、核对芯片引脚、批量改库或执行 SKILL 脚本。
          </p>
        </div>

        {/* Main 2-Column Showcase */}
        <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Capabilities + CTA */}
          <div className="lg:col-span-5 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
              {mcpCapabilities.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3.5 rounded-xl border border-border/70 bg-card/70 p-4 transition-all duration-200 hover:border-primary/30 hover:bg-card hover:shadow-xs"
                >
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <item.icon className="size-4.5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
                    <p className="mt-1 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <Button
                size="lg"
                className="cursor-pointer gap-2 flex-1 shadow-sm"
                asChild
              >
                <a
                  href={mcpRelease.downloadUrl}
                  target={mcpRelease.isDirectDownload ? undefined : '_blank'}
                  rel={mcpRelease.isDirectDownload ? undefined : 'noopener noreferrer'}
                >
                  <Download className="h-4 w-4" />
                  <span>
                    {mcpRelease.tag ? `下载 MCP (${mcpRelease.tag})` : '下载 MCP Server'}
                  </span>
                </a>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="cursor-pointer gap-2 flex-1 bg-background/80"
                asChild
              >
                <a href={GITHUB_MCP_REPO_URL} target="_blank" rel="noopener noreferrer">
                  <GitHubIcon className="h-4 w-4" />
                  <span>MCP 源码</span>
                  {mcpRelease.stars !== null && mcpRelease.stars > 0 && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-muted px-1.5 py-0.5 text-[11px] font-semibold">
                      <Star className="h-2.5 w-2.5 fill-current" />
                      {mcpRelease.stars}
                    </span>
                  )}
                </a>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span>MIT 开源协议</span>
              <span className="text-border">•</span>
              <span>{mcpRelease.fileSizeText ? `单文件 ${mcpRelease.fileSizeText}` : '单文件 Go 二进制'}</span>
              <span className="text-border">•</span>
              <a
                href={GITHUB_MCP_RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
              >
                <span>查看所有发行版</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {/* Right: Interactive Terminal / Demo Card */}
          <div className="lg:col-span-7">
            <Card className="overflow-hidden border-border/80 shadow-xl shadow-foreground/5 bg-card">
              {/* Top Window Header + Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 bg-muted/40 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full bg-red-400/80" />
                  <span className="size-2.5 rounded-full bg-amber-400/80" />
                  <span className="size-2.5 rounded-full bg-emerald-400/80" />
                  <span className="ml-2 text-xs font-mono text-muted-foreground">
                    boomflow-cadence-mcp
                  </span>
                </div>

                {/* Switcher Tabs */}
                <div className="inline-flex rounded-lg bg-muted p-0.5 border border-border/60">
                  <button
                    type="button"
                    onClick={() => setActiveTab('demo')}
                    className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-all ${
                      activeTab === 'demo'
                        ? 'bg-background text-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    AI 实战流程
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('setup')}
                    className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium transition-all ${
                      activeTab === 'setup'
                        ? 'bg-background text-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    30 秒快速接入
                  </button>
                </div>
              </div>

              <CardContent className="p-5 sm:p-6">
                {activeTab === 'demo' ? (
                  <div className="space-y-5">
                    {/* User Prompt Bubble */}
                    <div className="rounded-xl border border-border/70 bg-muted/40 p-4">
                      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground mb-1.5">
                        <Bot className="h-3.5 w-3.5 text-primary" />
                        <span>自然语言指令</span>
                      </div>
                      <p className="text-sm font-medium text-foreground leading-relaxed">
                        “用 boomflow-cadence-mcp 核对 90.BTB 页的 J1 连接器引脚，对照 U1000 修正错标引脚，备份后保存并复核。”
                      </p>
                    </div>

                    {/* Tool Execution Trace */}
                    <div className="space-y-2.5">
                      {demoTrace.map((step, i) => (
                        <div
                          key={step.tool}
                          className="flex items-start gap-3 rounded-lg border border-border/60 bg-background/70 px-3.5 py-2.5 text-xs sm:text-sm"
                        >
                          <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-mono text-[11px] font-semibold">
                            {i + 1}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <code className="font-mono font-semibold text-foreground text-xs">
                                {step.tool}
                              </code>
                              <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                                {step.meta}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
                              {step.detail}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Supported Clients Strip */}
                    <div className="pt-2 border-t border-border/60 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-muted-foreground mr-1">支持客户端：</span>
                      {supportedClients.map((client) => (
                        <Badge
                          key={client}
                          variant="secondary"
                          className="rounded-full text-[11px] font-medium px-2.5 py-0.5"
                        >
                          {client}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* Step 1 */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
                          <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-[11px]">
                            1
                          </span>
                          <span>一键自动安装 Capture & Allegro 桥接脚本</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy('install', installCmd)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                        >
                          {copiedKey === 'install' ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-500" />
                              <span className="text-emerald-600 dark:text-emerald-400">已复制</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>复制</span>
                            </>
                          )}
                        </button>
                      </div>
                      <div className="rounded-xl border border-border/70 bg-muted/50 px-4 py-3 font-mono text-xs text-foreground flex items-center gap-2 overflow-x-auto">
                        <Terminal className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <code className="whitespace-nowrap select-all">{installCmd}</code>
                      </div>
                    </div>

                    {/* Step 2 */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
                          <span className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-[11px]">
                            2
                          </span>
                          <span>添加到你的 AI 客户端 MCP 配置</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy('json', mcpConfigJson)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                        >
                          {copiedKey === 'json' ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-500" />
                              <span className="text-emerald-600 dark:text-emerald-400">已复制</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>复制</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="rounded-xl border border-border/70 bg-muted/50 p-4 font-mono text-xs text-foreground overflow-x-auto leading-relaxed">
                        <code>{mcpConfigJson}</code>
                      </pre>
                    </div>

                    <p className="text-xs text-muted-foreground leading-relaxed">
                      提示：加上 <code className="rounded bg-muted px-1 py-0.5 font-mono text-foreground">&quot;--read-only&quot;</code> 启动参数即可锁定为纯只读巡检模式，完全禁止写入工程文件；与 BoomFlow 桌面版端口完全隔离，可同时并行使用。
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  )
}
