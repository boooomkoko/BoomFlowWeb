"use client"

import { useMemo, useState } from 'react'
import Image from 'next/image'
import {
  ArrowRight,
  ArrowRightLeft,
  Ban,
  Box,
  Calculator,
  CheckCircle2,
  Cpu,
  Crosshair,
  Expand,
  FileCode2,
  FileDown,
  FileOutput,
  FileSpreadsheet,
  FolderCog,
  GitCompareArrows,
  Grid2x2,
  Hash,
  Keyboard,
  Layers,
  LayoutGrid,
  Map,
  Palette,
  PenTool,
  Scissors,
  Search,
  ShieldCheck,
  Sparkles,
  SquareDashed,
  TableProperties,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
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

const fabHighlights = [
  {
    icon: LayoutGrid,
    title: '自适应 ANSI/ISO 图框与分区排版',
    description:
      '按内容包围盒自动伸缩内外双线边框、1..8 × A..F 坐标分区与四边对位刻度，右下角零碰撞停靠 5 行工程标题栏，预览与一键导出全链路联动。',
  },
  {
    icon: Layers,
    title: 'NVIDIA 风格三色叠层与叠孔',
    description:
      '独立铜箔/介质实心 Shape 色块、梯形激光微孔与机械盲埋孔，自动绘制 Stacked Vias 叠孔组合，下方紧贴含铜厚、介质厚与 Dk/Df 的完整叠层表。',
  },
  {
    icon: FileDown,
    title: 'HDI 多钻孔均衡网格 + 矢量 PDF',
    description:
      '21 组 HDI 盲埋孔表自动按双列齐平排布告别杂乱堆叠，联动原生 pdf_out 自动输出独立矢量 *_FAB_DRAWING.pdf 与动态 IPC-6012 制造说明。',
  },
  {
    icon: ShieldCheck,
    title: 'DFM 预检 · 5 套预设 · 防串目录',
    description:
      '导出前自动体检板框/铜皮/飞线/DRC；内置加宽「Allegro 原生」、嘉立创、华秋与 Protel 预设，auto 无损 2:5/4:4 并根治历史 ads_sdart 污染。',
  },
]

const workbenchHighlights = [
  {
    icon: LayoutGrid,
    title: '封装库工作台（Footprint Hub）',
    tag: 'New',
    description:
      '秒级索引本地 .dra/.psm/.pad 生成缩略图，按引脚与 Pitch 检索；内置 .pad 焊盘编辑、Datasheet 两点标定叠图、双封装视觉 Diff、全库 10+ 项体检与批量规范化直编。',
  },
  {
    icon: Map,
    title: '交互式位号图（iBOM）',
    tag: 'New',
    description:
      '一键从当前桥接工程或本地 .brd 目录渲染正反面/并排视图；支持网络与 Pin 1 高亮、点击直跳 Allegro 定位、装配备料进度勾选与单文件离线 HTML 导出。',
  },
  {
    icon: GitCompareArrows,
    title: 'PCB 全层可视化对比（PCB Diff）',
    tag: 'New',
    description:
      '全层（含所有内层铜皮）、丝印、阻焊、器件与网络立体核对；支持红绿 XOR 叠加、卷帘滑块、闪烁对比、并排同步与坐标对齐微调，一键导出离线 HTML 差异报告。',
  },
  {
    icon: TableProperties,
    title: 'Capture 属性管理 & 集成 BOM',
    tag: 'New',
    description:
      '类 Excel 框选、拖动填充柄、Ctrl+C/V 互通 Excel、50 步撤销与点击定位原理图，一键导出默认 / 嘉立创 SMT 真 .xlsx；配套跨页连接体检与双模式位号重标注。',
  },
]

const lcscHighlights = [
  {
    icon: Box,
    title: '四宫格核对 & 停产料号召回',
    description:
      '搜索立创商城与嘉立创官方器件库（自动召回下架/停产历史料号），实时预览实物图、WebGL 3D、符号与封装；PDF 数据手册直存库目录。',
  },
  {
    icon: Sparkles,
    title: '100 mil 网格对齐 & 引脚规范化',
    description:
      '参照 OrCAD 原生库规范将 SymbolBBox 锚定至 (0,0) 并向上取整至 100 mil 格点；支持引脚属性统一设为 Passive 与跨单元重名引脚自动追加编号后缀。',
  },
  {
    icon: ShieldCheck,
    title: '异形焊盘修复 & 纯 Rust 3D 去标',
    description:
      '自动规范 CCW 异形多边形阻焊与完整钢网、散热盘分窗开孔；无损剥离正反面 LCEDA / EasyEDA Logo 并自校准 XYZ 居中，为 SPB 16.6 补齐 step pkg map 绑定。',
  },
  {
    icon: Cpu,
    title: '合并单库 / 按器件独立 .olb',
    description:
      '支持合并单库或按器件名拆分为独立 .olb，库名留空直出根目录；写锁预检 + 双备份 + DboSession 校验回滚，按 PE 位数配对 32/64 位编译链。',
  },
]

const layoutHighlights = [
  {
    icon: Scissors,
    title: '差分过孔挖空',
    description:
      '单击自动配对 150 mil 同对过孔、多对框选防跨对、全板批量生成胶囊形 ROUTE KEEPOUT，支持盲埋孔四级焊盘回退、双圆心判重与事务回滚。',
  },
  {
    icon: SquareDashed,
    title: '焊盘四角挖空',
    description:
      '点选/框选焊盘或整颗器件，自动在四角铺铜挖除圆角小方块（默认 10×10 mil, R2.5），支持 Manual Void 无 P-K DRC 与 Keepout 双模式。',
  },
  {
    icon: Keyboard,
    title: 'ENV 快捷键管理',
    tag: 'New',
    description:
      '自动解析当前生效 pcbenv/env 中的 funckey 与 alias，提供按键录制、冲突标红预警、模板套用、单条启停与免重启 Allegro 实时热生效。',
  },
  {
    icon: Palette,
    title: 'PCB 配色复用',
    description:
      '内置 6 套实测校准 192 色板层主题（AD / KiCad / 嘉立创 / PADS / 护眼），支持跨板提取个人色卡、GND 自动着色与一键还原。',
  },
  {
    icon: FolderCog,
    title: '封装库路径管理',
    description:
      '统一可视化管理 psm/pad/step/dev 四类路径，自动为含空格路径补双引号并保留大小写，相对路径豁免、失效绝对路径标红一键清理。',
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
    title: '6 套 shadcn 主题 + 统一滚动与混排',
    description:
      '内置 Vega / Nova / Lyra / Maia / Mira / Luma 六套官方风格、中英字体协调混排与全局统一 ScrollArea，Lyra 严格呈现 0px 工业直角。',
  },
  {
    icon: Layers,
    title: 'SPB 16.6 – 25.1 多版本严格隔离',
    description:
      '自动发现 16.6 (32 位 Tcl 8.4) 至 25.1 (64 位 Tcl 8.6) 全部版本，隔离 PATH / pcbenv / License 缓存并动态适配 olb.xsd 与 16.6 step pkg map。',
  },
  {
    icon: ShieldCheck,
    title: '企业加密兼容 & Qt 布局护盾',
    description:
      '立创建库、封装库工作台与 iBOM / PCB Diff 全线内置透明加密兼容模式，叠加注册表停靠布局护盾，绝不冲掉 Allegro 工具栏与面板布局。',
  },
  {
    icon: PenTool,
    title: '纯 Rust 真矢量丝印引擎',
    description:
      'DirectWrite 矢量系统字体（B/I/U/反白）、SVG/位图/剪贴板粘贴与 16 种内置标牌，输出 L2A/2 原生圆弧、背面镜像与真实尺寸跟手放置框。',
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
    description:
      '立创商城与器件库检索、四宫格预览、编译 .dra/.psm/.pad/.ssm + 去 Logo 3D STEP 绑定，支持 SPB 16.6–25.1 与加密兼容模式。',
  },
  {
    icon: FileDown,
    name: 'Gerber 一键导出',
    keywords: 'Gerber · 钻孔 · 工艺图 · ZIP',
    badge: 'V2',
    description:
      '发板前 DFM 预检、大厂级制板工艺图套件（自适应图框 + 三色叠层/叠孔 + HDI 多钻孔排版 + 矢量 PDF）、5 套预设、8 步管线与双包 ZIP。',
  },
  {
    icon: LayoutGrid,
    name: '封装库工作台',
    keywords: '预览 · 焊盘 · 叠图 · 体检',
    badge: 'New',
    description:
      '本地 .dra/.psm/.pad 缩略图检索、可视化 .pad 焊盘编辑、Datasheet 两点标定叠图、双封装视觉 Diff、全库体检与批量规范化直编。',
  },
  {
    icon: Map,
    name: '交互式位号图 (iBOM)',
    keywords: '位号图 · BOM · HTML',
    badge: 'New',
    description:
      '桥接直出或扫描本地 .brd，正反面并排视图、网络与 Pin 1 高亮、点击直跳 Allegro 定位、装配备料勾选与单文件离线 HTML 导出。',
  },
  {
    icon: GitCompareArrows,
    name: 'PCB 全层对比',
    keywords: '全层 · 差异 · 报告',
    badge: 'New',
    description:
      '全层（含所有内层铜皮）与器件/网络立体比对，支持红绿 XOR 叠加、卷帘滑块、闪烁对比、并排同步、坐标微调与离线 HTML 报告。',
  },
  {
    icon: Keyboard,
    name: 'ENV 快捷键管理',
    keywords: 'funckey · alias · env',
    badge: 'New',
    description:
      '解析当前生效 pcbenv/env，按键录制、冲突标红检测、常用模板套用、单条启停与免重启 Allegro 实时热生效。',
  },
  {
    icon: FolderCog,
    name: '封装库路径管理',
    keywords: 'psm · pad · step',
    description:
      '4 类库路径可视化置顶/排序，自动补空格引号并保留大小写，相对路径豁免、失效路径标红一键清理，ENV/会话双模式。',
  },
  {
    icon: Palette,
    name: 'PCB 配色工具',
    keywords: 'AD · PADS · KiCad',
    description:
      '6 套实测校准 192 色板层主题（Altium / KiCad / 嘉立创 / PADS / 护眼），支持跨板提取个人方案、透明度调节与一键还原。',
  },
  {
    icon: Scissors,
    name: '差分过孔挖空',
    keywords: '反焊盘 · 批量挖空',
    description:
      '单击自动配对 / 多对框选 / 全板批量生成胶囊形 ROUTE KEEPOUT 反焊盘，四级焊盘回退、双圆心判重与事务回滚。',
  },
  {
    icon: SquareDashed,
    name: '焊盘四角挖空',
    keywords: '圆角避铜 · 点选/框选',
    description:
      '对选中焊盘或整颗器件自动在四角铺铜挖除圆角避铜区（默认 10×10 mil, R2.5），支持 Manual Void（无 P-K DRC）与 Keepout。',
  },
  {
    icon: PenTool,
    name: '矢量丝印工具',
    keywords: '文字 · SVG · 标牌',
    description:
      'DirectWrite 真矢量字体（B/I/U/反白）、SVG/位图/剪贴板粘贴与 16 种内置标牌，输出 L2A/2 原生圆弧与背面镜像。',
  },
  {
    icon: FileCode2,
    name: '自定义 SKILL 托管',
    keywords: '.il 界面托管',
    badge: 'Beta',
    description:
      '导入个人 .il 脚本自动重写 axlForm*，现代流式 / 经典网格双布局实时接管渲染并与 Allegro 双向联动执行。',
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
    description: '高精度 mil ↔ mm 及 PCB 工程常用线宽、电流、过孔参数即时换算。',
  },
  {
    icon: Crosshair,
    name: '自动过孔',
    keywords: '网络阵列打孔',
    description:
      '在 ROUTE KEEPIN 内自动避让走线、焊盘与禁布区，按间距与格点批量铺设 GND 阵列过孔。',
  },
  {
    icon: FileOutput,
    name: '导出符号',
    keywords: '封装 · 焊盘导出',
    description: '读取当前 .brd 全部封装列表，勾选后一键批量导出 .dra 与关联焊盘。',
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
    description:
      '搜索立创商城与器件库，100 mil 网格对齐、支持引脚统一 Passive 与重名自动追加编号，编译合并或独立 .olb（SPB 16.6–25.1），一键放入原理图。',
  },
  {
    icon: TableProperties,
    name: '属性管理&BOM',
    keywords: '编辑 · 定位 · BOM',
    badge: 'New',
    description:
      '类 Excel 批量编辑整工程/当前页/选中器件属性，互通 Excel 粘贴、50 步撤销、点击定位原理图，一键导出默认 / 嘉立创 SMT 真 .xlsx BOM。',
  },
  {
    icon: Hash,
    name: '位号重新标注',
    keywords: '按页 / 连续双模式',
    description:
      '支持按页编号（含页码 1–N 快捷重排）与跨页连续编号双模式，内置多单元后缀对齐与冲突预检。',
  },
  {
    icon: ArrowRightLeft,
    name: '跨页连接',
    keywords: '放置 · 替换 · 体检',
    description:
      '批量放置 IN / OUT / INOUT 页间连接符或网络标号，支持原地批量替换与全工程悬空/缺失跨页网络体检。',
  },
  {
    icon: Ban,
    name: 'NC 标记',
    keywords: '空贴 · NC/*** 前缀',
    description:
      '对选中器件一键标记、切换或清除 NC / *** 空贴前缀与属性，交互清晰无误触。',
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
  const [toolboxQuery, setToolboxQuery] = useState('')
  const [lightbox, setLightbox] = useState<LightboxItem | null>(null)

  const filteredTools = useMemo(() => {
    const pool = toolboxTab === 'allegro' ? allegroTools : captureTools
    const q = toolboxQuery.trim().toLowerCase()
    if (!q) return pool
    return pool.filter(
      (tool) =>
        tool.name.toLowerCase().includes(q) ||
        tool.keywords.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q)
    )
  }, [toolboxTab, toolboxQuery])

  const fabVisual: LightboxItem = {
    title: 'Gerber 一键导出工作台 V2 & 10L HDI 实板直出矢量制板工艺图',
    description:
      '左侧为 DFM 自检与板厂预设工作台，右侧为 Allegro 17.2 原生 pdf_out 直出的 10 层 HDI 矢量 FAB_DRAWING.pdf（含自适应图框、三色叠层/叠孔与 21 组钻孔表均衡网格）',
    lightSrc: '/showcase/fab-light.png',
    darkSrc: '/showcase/fab-dark.png',
    width: 2560,
    height: 1520,
  }

  const workbenchesVisual: LightboxItem = {
    title: '四大新增宽屏工程工作台 · 实机界面预览',
    description:
      '本地封装库工作台（Footprint Hub）、交互式位号图（iBOM）、PCB 全层对比（PCB Diff）与 OrCAD Capture 属性管理 & 真 .xlsx BOM',
    lightSrc: '/showcase/workbenches-light.png',
    darkSrc: '/showcase/workbenches-dark.png',
    width: 2560,
    height: 1792,
  }

  const lcscVisual: LightboxItem = {
    title: '立创商城一键建库 · 宽屏双栏四宫格实机预览',
    description:
      'SY8368 / C207642：实物图、WebGL 3D 去标、100 mil 网格对齐符号与 CCW 异形多边形 PCB 封装一站式核对',
    lightSrc: '/showcase/lcsc-light.png',
    darkSrc: '/showcase/lcsc-dark.png',
    width: 2400,
    height: 1696,
  }

  const toolsVisual: LightboxItem = {
    title: '高频板级细节工具 · 实机界面预览',
    description:
      '立创一键建库、差分过孔挖空、PCB 配色复用（6 套校准主题）与封装库路径管理真实前端截图',
    lightSrc: '/showcase/tools-light.png',
    darkSrc: '/showcase/tools-dark.png',
    width: 2560,
    height: 1712,
  }

  const themesVisual: LightboxItem = {
    title: '6 套官方 shadcn 主题风格 · SPB 16.6–24.1 多版本隔离',
    description:
      'Lyra 0px 工业直角、Nova 默认、Maia 柔和主题与 Cadence 多版本全局隔离切换实机界面',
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
            从立创建库、封装体检、改版对比到制板工艺图全链路直连
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            以下均为 BoomFlow 真实桌面端与 Allegro 实板输出画面（自动跟随明暗模式，点击任意画面可放大查看高清原图），全面兼容 OrCAD Capture 与 Allegro PCB Editor（SPB 16.6 – 24.1）。
          </p>
        </div>

        {/* Block 1: Gerber V2 & Fab Drawing Suite (v0.3.10 Flagship) */}
        <div className="mx-auto max-w-6xl space-y-10 mb-24 sm:mb-28">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2.5 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="rounded-full px-3 py-0.5 text-xs font-medium">
                  01 · v0.3.10 旗舰升级
                </Badge>
                <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-xs font-mono">
                  10L HDI 实板直出 · FAB_DRAWING.pdf
                </Badge>
              </div>
              <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Gerber 一键导出工作台 V2 与大厂级制板工艺图套件
              </h3>
              <p className="text-muted-foreground text-base leading-relaxed">
                在 PCB 内自动生成自适应工程图框、NVIDIA 风格三色实心 Shape 叠层/叠孔剖面图、多钻孔表均衡网格与 IPC-6012 制造说明，并同步导出独立矢量 <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono">*_FAB_DRAWING.pdf</code> 与全套制造 ZIP 包。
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

          <ShowcaseFrame item={fabVisual} onZoom={setLightbox} />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {fabHighlights.map((item, index) => (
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

        {/* Block 2: Four Widescreen Engineering Workbenches */}
        <div className="mx-auto max-w-6xl space-y-10 mb-24 sm:mb-28">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="rounded-full px-3 py-0.5 text-xs font-medium">
                02 · 四大新增宽屏工程工作台
              </Badge>
              <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-xs">
                封装库 · 位号图 iBOM · PCB 全层对比 · Capture 属性管理 &amp; BOM
              </Badge>
            </div>
            <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">
              窄边栏随时一键展开，把重型工程核对做成桌面工作台
            </h3>
            <p className="text-muted-foreground text-base leading-relaxed">
              平时 380px 贴边不占视野，进入本地封装体检、离线位号图、双板全层 Diff 或原理图批量属性管理时自动平滑切换宽屏双/三栏布局，支持离线 HTML 与真 <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono">.xlsx</code> 一键交付。
            </p>
          </div>

          <ShowcaseFrame item={workbenchesVisual} onZoom={setLightbox} />

          <div className="grid gap-4 sm:grid-cols-2">
            {workbenchHighlights.map((item, index) => (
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
                <h4 className="text-foreground font-semibold text-sm sm:text-base">{item.title}</h4>
                <p className="text-muted-foreground mt-1.5 text-xs sm:text-sm leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Block 3: LCSC One-Click Library */}
        <div className="mx-auto max-w-6xl space-y-10 mb-24 sm:mb-28">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="rounded-full px-3 py-0.5 text-xs font-medium">
                03 · 双端置顶核心
              </Badge>
              <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-xs font-mono">
                100 mil 落格 · SPB 16.6–24.1 原生 .olb · 3D 去标
              </Badge>
            </div>
            <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">
              立创商城一键建库 + 纯 Rust 3D STEP 去标
            </h3>
            <p className="text-muted-foreground text-base leading-relaxed">
              搜索立创商城与官方器件库 → 四宫格交互核对 → 原地直编 OrCAD <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono">.olb</code>（支持合并单库 / 按器件独立输出）与 Allegro <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono">.dra/.psm/.pad/.ssm</code> 并绑定去 Logo 3D 模型，直接放入当前原理图。
            </p>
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

        {/* Block 4: High-Frequency Allegro Layout Tools */}
        <div className="mx-auto max-w-6xl space-y-10 mb-24 sm:mb-28">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="rounded-full px-3 py-0.5 text-xs font-medium">
                04 · Allegro 高频细节套件
              </Badge>
              <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-xs">
                差分挖空 · 四角避铜 · ENV 快捷键 · 配色复用 · 库路径 · SKILL 托管
              </Badge>
            </div>
            <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">
              把最繁琐的高频 Layout 重复操作做成一键工具
            </h3>
            <p className="text-muted-foreground text-base leading-relaxed">
              无需反复翻菜单、手改 <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-mono">pcbenv/env</code> 或担心弄乱停靠布局，所有参数可视化配置、实时校验、免重启热生效并支持撤销回滚。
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

        {/* Block 5: Themes, Multi-Version SPB 16.6-24.1 & Vector Silkscreen */}
        <div className="mx-auto max-w-6xl space-y-10 mb-24 sm:mb-28">
          <div className="space-y-2.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary" className="rounded-full px-3 py-0.5 text-xs font-medium">
                05 · 主题定制、企业级兼容与真矢量丝印
              </Badge>
              <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-xs font-mono">
                16.6 / 17.2 / 17.4 / 22.1 / 23.1 / 24.1
              </Badge>
            </div>
            <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">
              6 套官方主题 · SPB 多版本全局隔离与纯 Rust 矢量丝印
            </h3>
            <p className="text-muted-foreground text-base leading-relaxed">
              同一台电脑装了 SPB 16.6 和 17.2 / 24.1？在设置页一键切换目标版本，自动完成 32/64 位与 License 缓存隔离、桥接部署，并内置纯 Rust DirectWrite 真矢量丝印引擎。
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

        {/* Complete 21-Tool Matrix */}
        <div id="toolbox" className="mx-auto max-w-6xl scroll-mt-24 pt-4">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div className="space-y-2">
              <Badge variant="outline" className="rounded-full px-3.5 py-1">
                内置工具箱
              </Badge>
              <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">
                按需检索，全部开箱即用
              </h3>
              <p className="text-sm sm:text-base text-muted-foreground">
                桌面端支持 Bento 首页拖拽排序与 <kbd className="rounded border bg-background px-1.5 py-0.5 text-xs font-mono">Ctrl</kbd>+<kbd className="rounded border bg-background px-1.5 py-0.5 text-xs font-mono">K</kbd> 关键词秒搜（其中「一键建库（立创）」双端置顶）。
              </p>
            </div>

            {/* Search + Category Switcher */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative w-full sm:w-56">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
                <Input
                  value={toolboxQuery}
                  onChange={(e) => setToolboxQuery(e.target.value)}
                  placeholder="搜索工具或关键词..."
                  className="h-9 pl-8 pr-8 text-xs sm:text-sm bg-background/90"
                  aria-label="搜索内置工具"
                />
                {toolboxQuery && (
                  <button
                    type="button"
                    onClick={() => setToolboxQuery('')}
                    aria-label="清空搜索"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>

              <div className="inline-flex self-start sm:self-auto rounded-xl border border-border/80 bg-background/90 p-1 shadow-xs">
                <button
                  type="button"
                  onClick={() => setToolboxTab('allegro')}
                  className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-all ${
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
                  className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-all ${
                    toolboxTab === 'capture'
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  OrCAD Capture ({captureTools.length})
                </button>
              </div>
            </div>
          </div>

          {filteredTools.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-background/60 p-10 text-center text-sm text-muted-foreground">
              当前分类下未找到匹配「{toolboxQuery}」的工具，可尝试切换另一分类或清空关键词。
            </div>
          ) : (
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTools.map((tool) => (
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
                          variant={
                            tool.badge === '维护中'
                              ? 'outline'
                              : tool.badge === 'V2'
                                ? 'default'
                                : 'secondary'
                          }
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
          )}

          {/* 16.6 Compatibility Callout Strip */}
          <div className="mt-8 rounded-2xl border border-primary/25 bg-primary/[0.04] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <CheckCircle2 className="size-5 text-primary shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm sm:text-base font-semibold text-foreground">
                  已原生支持 Cadence SPB 16.6（Allegro 16.6 &amp; OrCAD Capture 16.6）
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  按需启用 Tcl 8.4 兼容层（SPB 17.2+ 零性能开销），自动 PE 位数配对 32 位 <code className="font-mono text-foreground">tclsh84.exe</code> + <code className="font-mono text-foreground">orDb_Dll_Tcl.dll</code>、隔离跨版本 <code className="font-mono text-foreground">pcbenv</code> License 缓存并补齐 <code className="font-mono text-foreground">step pkg map</code> 3D 绑定。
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
