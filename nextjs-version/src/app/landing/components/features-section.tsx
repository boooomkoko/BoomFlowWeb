"use client"

import { useState } from 'react'
import Image from 'next/image'
import {
  ArrowRight,
  ArrowRightLeft,
  Ban,
  Box,
  Calculator,
  CheckCircle2,
  Circle,
  Cpu,
  Crosshair,
  Expand,
  FileCode2,
  FileOutput,
  FileSpreadsheet,
  FolderCog,
  Grid2x2,
  Hash,
  Layers,
  Palette,
  PenTool,
  Scissors,
  ShieldCheck,
  Sparkles,
  SquareDashed,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

const smoothScrollTo = (targetId: string) => {
  const element = document.querySelector(targetId)
  if (element) {
    element.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }
}

type LightboxItem = {
  title: string
  description: string
  lightSrc: string
  darkSrc: string
  width: number
  height: number
}

const lcscHighlights = [
  {
    icon: Box,
    title: '四宫格高精核对 & PDF 直存',
    description:
      '输入型号或立创编号实时预览实物图、WebGL 交互 3D、原理图符号与 PCB 封装；数据手册直存库目录不占 C 盘。',
  },
  {
    icon: Sparkles,
    title: '通用原理图符号转换引擎',
    description:
      '主相位原点与四边外框双向贴齐、紧凑 SVG 引脚与贝塞尔采样、堆叠焊盘自动隐藏重复编号、位号/型号自动避让引脚。',
  },
  {
    icon: ShieldCheck,
    title: '异形焊盘修复 & 纯 Rust 3D 去标',
    description:
      '自动规范 CCW 异形多边形阻焊与凸/凹散热盘钢网分窗；无损剥离正反面 LCEDA / EasyEDA 3D Logo 并自校准 XYZ 居中。',
  },
  {
    icon: Cpu,
    title: 'SPB 16.6 – 24.1 原生直编 .olb',
    description:
      '按 PE 位数自动配对 32/64 位 tclsh + orDb_Dll_Tcl 并动态探测 olb.xsd；追加前写锁预检、双备份与 DboSession 校验回滚。',
  },
]

const layoutHighlights = [
  {
    icon: Scissors,
    title: '差分过孔挖空',
    tag: 'New',
    description:
      '单击自动配对 150 mil 同对过孔、多对框选防跨对、全板批量生成胶囊形 ROUTE KEEPOUT，支持四级焊盘回退与事务回滚。',
  },
  {
    icon: SquareDashed,
    title: '焊盘四角挖空',
    tag: 'New',
    description:
      '点选/框选焊盘或整颗器件，自动在四角铺铜挖除圆角小方块（默认 10×10 mil, R2.5），支持 Manual Void 无 P-K DRC 与 Keepout。',
  },
  {
    icon: Palette,
    title: 'PCB 配色复用',
    tag: 'New',
    description:
      '内置 6 套实测校准 192 色板层主题（AD / KiCad / 嘉立创 / PADS / 护眼），支持跨板提取个人色卡、GND 自动着色与一键还原。',
  },
  {
    icon: FolderCog,
    title: '封装库路径管理',
    tag: 'New',
    description:
      '统一可视化管理 psm/pad/step/dev 四类路径，自动为含空格路径加引号并保留大小写，失效绝对路径标红一键清理。',
  },
  {
    icon: PenTool,
    title: '真矢量丝印引擎',
    description:
      '纯 Rust DirectWrite 矢量系统字体（B/I/U/反白）、SVG/位图/剪贴板粘贴与 16 种内置标牌，输出 L2A/2 原生圆弧与背面镜像。',
  },
  {
    icon: FileCode2,
    title: '自定义 SKILL 托管',
    tag: 'Beta',
    description:
      '导入个人老 .il 脚本自动重写 axlForm*，在 BoomFlow 内以现代流式 / 经典网格实时接管渲染并与 Allegro 双向联动执行。',
  },
]

const envHighlights = [
  {
    icon: Palette,
    title: '6 套官方 shadcn 主题 + 0px 工业直角',
    description:
      '内置 Vega / Nova / Lyra / Maia / Mira / Luma 六套官方风格、3 套字体、3 套图标库与明暗双色，Lyra 严格呈现 0px 工业直角。',
  },
  {
    icon: Layers,
    title: 'Cadence SPB 16.6 – 24.1 多版本严格隔离',
    description:
      '自动发现 16.6 (32 位 Tcl 8.4) 至 24.1 (64 位 Tcl 8.6) 全部版本并在设置页/导出弹窗一键切换；编译时隔离 PATH 防 DLL 冲突。',
  },
  {
    icon: FileSpreadsheet,
    title: 'OrCAD Capture 原理图效率闭环',
    description:
      '立创符号一键放入当前页、穿透多页读取导出 BOM、按页智能重标注位号、批量放置 IN/OUT/INOUT 跨页连接与 DNP/NC 标记。',
  },
  {
    icon: FileOutput,
    title: 'Gerber 全套生产资料一键静默导出',
    description:
      '批量静默输出钻孔表、5:5 光绘（含负片）、NC 钻孔/铣边、装配图、SMT 坐标/BOM、PDF、DXF 与 IPC-356 网表，告别逐个弹窗。',
  },
]

type ToolboxItem = {
  icon: typeof Cpu
  name: string
  keywords: string
  badge?: string
  description: string
}

const allegroTools: ToolboxItem[] = [
  {
    icon: Cpu,
    name: '一键建库（立创）',
    keywords: '.olb · 封装 · 3D',
    badge: '双端',
    description: '立创检索、四宫格预览、编译 .dra/.psm/.pad/.ssm + 去 Logo 3D STEP 绑定，支持 16.6–24.1 与加密兼容模式。',
  },
  {
    icon: Scissors,
    name: '差分过孔挖空',
    keywords: '反焊盘 · 批量挖空',
    badge: 'New',
    description: '单击自动配对 / 多对框选 / 全板批量生成胶囊形 ROUTE KEEPOUT 反焊盘，双圆心判重与事务回滚。',
  },
  {
    icon: SquareDashed,
    name: '焊盘四角挖空',
    keywords: '圆角避铜 · 点选/框选',
    badge: 'New',
    description: '对选中焊盘或器件自动在四角铺铜挖除圆角避铜区，支持 Manual Void（无 P-K DRC）与 Keepout。',
  },
  {
    icon: Palette,
    name: 'PCB 配色工具',
    keywords: 'AD · PADS · KiCad',
    badge: 'New',
    description: '6 套实测校准 192 色板层主题，支持跨板提取保存个人方案、70% 全局亮度与一键还原上次配色。',
  },
  {
    icon: FolderCog,
    name: '封装库路径管理',
    keywords: 'psm · pad · step',
    badge: 'New',
    description: '4 类路径可视化置顶/排序，完整保留空格引号与大小写，失效路径标红一键清理，ENV/会话双模式。',
  },
  {
    icon: FileCode2,
    name: '自定义 SKILL 托管',
    keywords: '.il 界面托管',
    badge: 'Beta',
    description: '导入个人 .il 脚本自动重写 axlForm*，现代流式 / 经典网格双布局实时接管渲染并与 Allegro 双向联动。',
  },
  {
    icon: PenTool,
    name: '矢量丝印工具',
    keywords: '文字 · SVG · 标牌',
    description: 'DirectWrite 真矢量字体（B/I/U/反白）、SVG/位图/剪贴板粘贴与 16 种内置标牌，输出 L2A/2 原生圆弧。',
  },
  {
    icon: FileOutput,
    name: 'Gerber 一键导出',
    keywords: 'Gerber · 钻孔 · SMT',
    description: '静默批量输出 5:5 光绘、钻孔表、NC 钻孔/铣边、装配图、SMT 坐标/BOM、PDF、DXF 与 IPC-356。',
  },
  {
    icon: Crosshair,
    name: '自动过孔',
    keywords: '网络阵列打孔',
    description: '在 ROUTE KEEPIN 内自动避让走线、焊盘与禁布区，按间距与格点批量铺设 GND 阵列过孔。',
  },
  {
    icon: Grid2x2,
    name: '快速网格',
    keywords: 'mil / mm 切换',
    description: 'mil / mm 常用工作格点一键瞬切，自动适配当前设计单位。',
  },
  {
    icon: Calculator,
    name: '计算器',
    keywords: '线宽 · 过孔换算',
    description: '高精度 mil ↔ mm 及 PCB 工程常用参数即时换算。',
  },
  {
    icon: Circle,
    name: '创建焊盘',
    keywords: '自定义焊盘',
    description: '可视化参数创建自定义 SMD、通孔（圆/方/椭圆槽孔）及过孔 .pad 文件。',
  },
  {
    icon: Box,
    name: '导出符号',
    keywords: '封装 · 焊盘导出',
    description: '读取当前 .brd 全部封装列表，勾选后一键批量导出 .dra 封装库。',
  },
  {
    icon: Layers,
    name: '添加动态铜皮',
    keywords: '动态铜皮区域',
    badge: '维护中',
    description: '动态铜皮与热焊盘快速铺设（持续优化维护中）。',
  },
]

const captureTools: ToolboxItem[] = [
  {
    icon: Cpu,
    name: '一键建库（立创）',
    keywords: '.olb · 封装 · 3D',
    badge: '双端',
    description: '搜索立创器件，原地编译或增量追加 .olb（兼容 SPB 16.6 – 24.1），一键放入当前活动原理图页面。',
  },
  {
    icon: FileSpreadsheet,
    name: 'BOM 工具',
    keywords: '汇总 · 表格导出',
    description: '实时穿透读取当前原理图 BOM（兼容多页与 Occurrence 属性），支持分组汇总与标准表格导出。',
  },
  {
    icon: Hash,
    name: '位号重新标注',
    keywords: '按页重排位号',
    description: '按原理图页面智能重新标注位号（Reference Designator），支持分块加载与精准定位。',
  },
  {
    icon: ArrowRightLeft,
    name: '跨页连接',
    keywords: 'Off-Page · 标号',
    description: '为选中引脚、导线或命名网络批量放置 IN / OUT / INOUT 页间连接符，或自动拉线附带网络标号。',
  },
  {
    icon: Ban,
    name: 'DNP / NC',
    keywords: '不焊 · 悬空标记',
    description: '对选中器件一键标记、清除或切换 DNP（不贴片）/ NC（空贴），同步 BOM 属性、值前缀与置灰显示。',
  },
]

function ShowcaseFrame({
  item,
  onZoom,
}: {
  item: LightboxItem
  onZoom: (item: LightboxItem) => void
}) {
  return (
    <div className="relative group">
      <div className="pointer-events-none absolute -inset-3 rounded-3xl bg-gradient-to-tr from-primary/15 via-primary/5 to-transparent opacity-60 blur-2xl transition-opacity duration-500 group-hover:opacity-90" />
      <button
        type="button"
        onClick={() => onZoom(item)}
        aria-label={`放大查看 ${item.title}`}
        className="relative block w-full text-left rounded-2xl border border-border/80 bg-muted/40 p-2 sm:p-2.5 shadow-xl shadow-foreground/5 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-2xl cursor-zoom-in"
      >
        <div className="relative overflow-hidden rounded-xl border border-border/60 bg-card">
          <Image
            src={item.lightSrc}
            alt={`${item.title}（亮色模式）`}
            width={item.width}
            height={item.height}
            className="block w-full h-auto dark:hidden"
            loading="lazy"
          />
          <Image
            src={item.darkSrc}
            alt={`${item.title}（暗色模式）`}
            width={item.width}
            height={item.height}
            className="hidden w-full h-auto dark:block"
            loading="lazy"
          />
          <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/85 px-3 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur-md opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            <Expand className="size-3.5" />
            <span>点击放大原图</span>
          </span>
        </div>
      </button>
    </div>
  )
}

export function FeaturesSection() {
  const [toolboxTab, setToolboxTab] = useState<'allegro' | 'capture'>('allegro')
  const [lightbox, setLightbox] = useState<LightboxItem | null>(null)

  const activeTools = toolboxTab === 'allegro' ? allegroTools : captureTools

  const lcscVisual: LightboxItem = {
    title: '立创商城一键建库 · 宽屏双栏四宫格实机预览',
    description: 'SY8368 / C207642：实物图、WebGL 3D 去标、12P 原理图符号与 CCW 异形多边形 PCB 封装一站式核对',
    lightSrc: '/showcase/lcsc-light.png',
    darkSrc: '/showcase/lcsc-dark.png',
    width: 2400,
    height: 1696,
  }

  const toolsVisual: LightboxItem = {
    title: '四大核心效率工具 · 实机界面预览',
    description: '立创一键建库、差分过孔挖空、PCB 配色复用（6 套校准主题）与封装库路径管理真实前端截图',
    lightSrc: '/showcase/tools-light.png',
    darkSrc: '/showcase/tools-dark.png',
    width: 2560,
    height: 1712,
  }

  const themesVisual: LightboxItem = {
    title: '6 套官方 shadcn 主题风格 · SPB 16.6–24.1 多版本隔离 · Gerber 导出',
    description: 'Lyra 0px 工业直角、Nova 默认、Maia 柔和主题与 Cadence 多版本全局切换实机界面',
    lightSrc: '/showcase/themes-light.png',
    darkSrc: '/showcase/themes-dark.png',
    width: 2400,
    height: 1416,
  }

  return (
    <section id="features" className="py-20 sm:py-28 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center mb-16 sm:mb-20">
          <Badge variant="outline" className="mb-4 rounded-full px-3.5 py-1">
            核心能力与实机界面
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            从立创一键建库到发板导出，全流程直连 Cadence
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            以下均为 BoomFlow 真实桌面端实机界面（自动跟随明暗模式，点击可放大查看高清原图），覆盖 OrCAD Capture 与 Allegro PCB Editor（SPB 16.6 – 24.1）。
          </p>
        </div>

        {/* Block 1: LCSC One-Click Library */}
        <div className="mx-auto max-w-6xl space-y-10 mb-24 sm:mb-28">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="rounded-full px-3 py-0.5 text-xs font-medium">
                  01 · 双端置顶核心
                </Badge>
                <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-xs font-mono">
                  SPB 16.6 – 24.1 原生 .olb
                </Badge>
              </div>
              <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">
                立创商城一键建库 + 纯 Rust 3D STEP 去标
              </h3>
              <p className="text-muted-foreground text-base leading-relaxed">
                搜索型号或立创编号 → 四宫格交互核对 → 原地直编 OrCAD <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono">.olb</code> 与 Allegro <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono">.dra/.psm/.pad/.ssm</code> 并自动校准绑定去 Logo 的 3D 模型，直接放入当前原理图。
              </p>
            </div>
            <Button
              size="lg"
              className="cursor-pointer gap-2 self-start lg:self-end shrink-0"
              onClick={(e) => {
                e.preventDefault()
                smoothScrollTo('#pricing')
              }}
            >
              <span>立即下载体验</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </div>

          <ShowcaseFrame item={lcscVisual} onZoom={setLightbox} />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {lcscHighlights.map((item, index) => (
              <div
                key={index}
                className="rounded-xl border border-border/60 bg-background/80 p-5 transition-all duration-200 hover:border-primary/30 hover:bg-background hover:shadow-xs"
              >
                <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <item.icon className="size-4.5" aria-hidden="true" />
                </div>
                <h4 className="text-foreground font-semibold text-sm">{item.title}</h4>
                <p className="text-muted-foreground mt-1.5 text-xs sm:text-sm leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Block 2: High-Frequency Allegro Layout Tools */}
        <div className="mx-auto max-w-6xl space-y-10 mb-24 sm:mb-28">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="rounded-full px-3 py-0.5 text-xs font-medium">
                02 · Allegro PCB Editor
              </Badge>
              <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-xs">
                差分挖空 · 配色复用 · 库路径 · 真矢量丝印 · SKILL 托管
              </Badge>
            </div>
            <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">
              把最繁琐的高频 Layout 重复操作做成一键工具
            </h3>
            <p className="text-muted-foreground text-base leading-relaxed">
              无需反复翻菜单、写命令行或担心弄乱 <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono">env</code> 与停靠布局，所有参数可视化配置、实时校验、一键落板并支持撤销回滚。
            </p>
          </div>

          <ShowcaseFrame item={toolsVisual} onZoom={setLightbox} />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {layoutHighlights.map((item, index) => (
              <div
                key={index}
                className="rounded-xl border border-border/60 bg-background/80 p-5 transition-all duration-200 hover:border-primary/30 hover:bg-background hover:shadow-xs"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <item.icon className="size-4.5" aria-hidden="true" />
                  </div>
                  {item.tag && (
                    <Badge variant="secondary" className="rounded-full px-2.5 py-0.5 text-[11px]">
                      {item.tag}
                    </Badge>
                  )}
                </div>
                <h4 className="text-foreground font-semibold text-sm">{item.title}</h4>
                <p className="text-muted-foreground mt-1.5 text-xs sm:text-sm leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Block 3: Themes, Multi-Version SPB 16.6-24.1 & Schematic/Production */}
        <div className="mx-auto max-w-6xl space-y-10 mb-24 sm:mb-28">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="rounded-full px-3 py-0.5 text-xs font-medium">
                03 · 主题定制与企业级兼容
              </Badge>
              <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-xs font-mono">
                16.6 / 17.2 / 17.4 / 22.1 / 23.1 / 24.1
              </Badge>
            </div>
            <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">
              6 套官方主题风格 · SPB 16.6–24.1 全局切换与发板闭环
            </h3>
            <p className="text-muted-foreground text-base leading-relaxed">
              同一台电脑装了 SPB 16.6 和 17.2 / 24.1？在设置页一键切换目标版本，自动完成 32/64 位隔离、桥接部署与 Capture / Allegro 双端工具流联动。
            </p>
          </div>

          <ShowcaseFrame item={themesVisual} onZoom={setLightbox} />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {envHighlights.map((item, index) => (
              <div
                key={index}
                className="rounded-xl border border-border/60 bg-background/80 p-5 transition-all duration-200 hover:border-primary/30 hover:bg-background hover:shadow-xs"
              >
                <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <item.icon className="size-4.5" aria-hidden="true" />
                </div>
                <h4 className="text-foreground font-semibold text-sm">{item.title}</h4>
                <p className="text-muted-foreground mt-1.5 text-xs sm:text-sm leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Complete 18-Tool Matrix */}
        <div id="toolbox" className="mx-auto max-w-6xl scroll-mt-24 pt-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div className="space-y-2">
              <Badge variant="outline" className="rounded-full px-3.5 py-1">
                完整工具箱 · 18 款内置工具
              </Badge>
              <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">
                按需检索，全部开箱即用
              </h3>
              <p className="text-sm sm:text-base text-muted-foreground">
                桌面端内置 4+2 Bento 首页、拖拽排序与 <kbd className="rounded border bg-background px-1.5 py-0.5 text-xs font-mono">Ctrl</kbd>+<kbd className="rounded border bg-background px-1.5 py-0.5 text-xs font-mono">K</kbd> 关键词秒搜。
              </p>
            </div>

            {/* Category Switcher */}
            <div className="inline-flex self-start md:self-end rounded-xl border border-border/80 bg-background/90 p-1 shadow-xs">
              <button
                type="button"
                onClick={() => setToolboxTab('allegro')}
                className={`cursor-pointer rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-all ${
                  toolboxTab === 'allegro'
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Allegro PCB ({allegroTools.length})
              </button>
              <button
                type="button"
                onClick={() => setToolboxTab('capture')}
                className={`cursor-pointer rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-all ${
                  toolboxTab === 'capture'
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                OrCAD Capture ({captureTools.length})
              </button>
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {activeTools.map((tool) => (
              <div
                key={`${toolboxTab}-${tool.name}`}
                className="flex items-start gap-3.5 rounded-xl border border-border/65 bg-background/85 p-4 transition-all duration-200 hover:border-primary/35 hover:bg-background hover:shadow-xs"
              >
                <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <tool.icon className="size-4.5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-semibold text-foreground">{tool.name}</h4>
                    {tool.badge && (
                      <Badge
                        variant={tool.badge === '维护中' ? 'outline' : 'secondary'}
                        className="rounded-full px-2 py-0 text-[10px] font-medium"
                      >
                        {tool.badge}
                      </Badge>
                    )}
                  </div>
                  <p className="text-[11px] font-mono text-primary/80 mt-0.5">{tool.keywords}</p>
                  <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                    {tool.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* 16.6 Compatibility Callout Strip */}
          <div className="mt-8 rounded-2xl border border-primary/25 bg-primary/[0.04] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <CheckCircle2 className="size-5 text-primary shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm sm:text-base font-semibold text-foreground">
                  已原生支持 Cadence SPB 16.6（Allegro 16.6 &amp; OrCAD Capture 16.6）
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  按需启用 Tcl 8.4 兼容层（SPB 17.2+ Tcl 8.6 零性能开销），自动 PE 位数配对 32 位 <code className="font-mono text-foreground">tclsh84.exe</code> + <code className="font-mono text-foreground">orDb_Dll_Tcl.dll</code> 并动态适配本机 <code className="font-mono text-foreground">olb.xsd</code>。
                </p>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              className="cursor-pointer shrink-0 bg-background/80 gap-1.5"
              onClick={(e) => {
                e.preventDefault()
                smoothScrollTo('#pricing')
              }}
            >
              <span>查看环境要求</span>
              <ArrowRight className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Full-Resolution Showcase Lightbox */}
      <Dialog open={lightbox !== null} onOpenChange={(open) => !open && setLightbox(null)}>
        <DialogContent className="sm:max-w-6xl w-[calc(100%-1.5rem)] p-4 sm:p-6 max-h-[92vh] overflow-y-auto">
          {lightbox && (
            <>
              <DialogHeader>
                <DialogTitle className="text-base sm:text-lg pr-8">{lightbox.title}</DialogTitle>
                <DialogDescription className="text-xs sm:text-sm">
                  {lightbox.description}
                </DialogDescription>
              </DialogHeader>
              <div className="overflow-hidden rounded-xl border border-border bg-card">
                <Image
                  src={lightbox.lightSrc}
                  alt={`${lightbox.title}（亮色模式）`}
                  width={lightbox.width}
                  height={lightbox.height}
                  className="block w-full h-auto dark:hidden"
                />
                <Image
                  src={lightbox.darkSrc}
                  alt={`${lightbox.title}（暗色模式）`}
                  width={lightbox.width}
                  height={lightbox.height}
                  className="hidden w-full h-auto dark:block"
                />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
}
