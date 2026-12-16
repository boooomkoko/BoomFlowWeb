const DEFAULT_SITE_URL = 'https://flow.boooom.cn'

function normalizeSiteUrl(raw?: string): string {
  const trimmed = raw?.trim()
  if (!trimmed) return DEFAULT_SITE_URL
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
  return withProtocol.replace(/\/+$/, '')
}

export const SITE_URL = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL)
export const SITE_NAME = 'BoomFlow'
export const SITE_TITLE =
  'BoomFlow - 开源 Cadence SPB 16.6–24.1 OrCAD Capture & Allegro PCB 效率工作台'
export const SITE_DESCRIPTION =
  'BoomFlow 是一款基于 MIT 协议开源免费的 Windows 桌面效率工作台，原生兼容 Cadence SPB 16.6 – 24.1（Allegro PCB Editor & OrCAD Capture）。零 Node.js / Python 依赖，内置 Gerber 一键导出 V2 与大厂级制板工艺图套件、封装库工作台（Footprint Hub）、交互式位号图（iBOM）、PCB 全层对比、Capture 属性管理 & 真 .xlsx BOM、立创商城一键建库（100 mil 网格对齐 + 3D STEP 去标）与 ENV 快捷键管理等 21 款工具，并同源开源 boomflow-cadence-mcp 支持 AI 自动化设计。'

export const SITE_KEYWORDS = [
  'BoomFlow',
  'BoomFlow Cadence',
  'Cadence SPB 16.6',
  'OrCAD 16.6',
  'Allegro 16.6',
  'Cadence SPB 17.2',
  'OrCAD Capture',
  'Allegro PCB Editor',
  'Allegro Gerber 一键导出',
  'PCB 制板工艺图',
  'HDI 叠孔剖面图',
  'Allegro 封装库工作台',
  'Allegro 交互式位号图 iBOM',
  'Allegro PCB 全层对比',
  'OrCAD 属性管理',
  '嘉立创 SMT BOM 导出',
  'Allegro ENV 快捷键管理',
  '立创商城一键建库',
  'EasyEDA 转 OrCAD OLB',
  'STEP 3D 模型去 Logo',
  'Allegro 真矢量丝印',
  'Allegro 差分过孔挖空',
  'Allegro 焊盘四角挖空',
  'Allegro PCB 配色复用',
  'Allegro 封装库路径管理',
  'Cadence SKILL 托管',
  'boomflow-cadence-mcp',
  'Cadence MCP',
  '开源 EDA 工具',
  'Tauri v2',
]

export const OG_IMAGE_PATH = '/showcase/fab-light.png'
export const OG_IMAGE_WIDTH = 2560
export const OG_IMAGE_HEIGHT = 1520

const GITHUB_REPO =
  process.env.NEXT_PUBLIC_GITHUB_REPO?.trim().replace(/^\/+|\/+$/g, '') ||
  'boooomkoko/BoomFlow'
const GITHUB_MCP_REPO =
  process.env.NEXT_PUBLIC_GITHUB_MCP_REPO?.trim().replace(/^\/+|\/+$/g, '') ||
  'boooomkoko/boomflow-cadence-mcp'

export const PROJECT_REPO_URL = `https://github.com/${GITHUB_REPO}`
export const PROJECT_LATEST_RELEASE_URL = `${PROJECT_REPO_URL}/releases/latest`
export const PROJECT_LICENSE_URL = `${PROJECT_REPO_URL}/blob/main/LICENSE`
export const PROJECT_MCP_REPO_URL = `https://github.com/${GITHUB_MCP_REPO}`

export type FaqItem = {
  value: string
  question: string
  answer: string
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    value: 'item-1',
    question: 'BoomFlow 是完全免费且开源的吗？',
    answer:
      '是的。BoomFlow 采用 MIT 协议在 GitHub 完全开源，包含前端、Rust 后端、Go 原生桥接服务以及全部明文 SKILL/Tcl 脚本，内置全部 21 款效率工具永久免费、无任何付费墙或功能限制，欢迎提交 PR 共建。',
  },
  {
    value: 'item-2',
    question: '支持哪些 Cadence SPB 版本（包括 16.6 吗）？多版本共存会冲突吗？',
    answer:
      '全面支持 Windows 10 / 11（64 位）上的 Cadence SPB 16.6 – 24.1（含 SPB_16.6 / OrCAD_16.6 32 位 + Tcl 8.4，以及 17.2 / 17.4 / 22.1 / 23.1 / 24.1 64 位版本）。内置多版本自动探测、单版本 PATH / pcbenv / License 缓存隔离与 PE 位数自动配对，并为缺乏 axlStepSet 的 SPB 16.6 自动补齐 step pkg map 3D STEP 绑定，杜绝 0xC000007B 与退出报错。',
  },
  {
    value: 'item-3',
    question: 'Gerber 一键导出 V2 与制板工艺图套件适合复杂 HDI 盲埋孔板吗？',
    answer:
      '非常合适。Gerber V2 内置发板前 DFM 自检、5 套板厂预设与 auto 无损 2:5/4:4 精度匹配；制板工艺图套件已在 10 层 HDI 盲埋孔实板上完成验证，自动生成自适应双线工程图框（1..8 × A..F）、NVIDIA 风格三色实心 Shape 叠层与 Stacked Vias 叠孔剖面图、多钻孔表均衡网格排版、动态 IPC-6012 制造说明与独立矢量 *_FAB_DRAWING.pdf，并内置 ads_sdart 守卫防止历史 pcbenv/env 污染输出目录。',
  },
  {
    value: 'item-4',
    question: '需要额外安装 Node.js 或 Python 环境吗？',
    answer:
      '不需要。BoomFlow 内置纯 Go 标准库静态编译的零依赖原生桥接程序（boomflow_bridge_server.exe），下载安装后一键自动部署桥接即可与 Allegro 和 OrCAD Capture 双向通信，终端电脑无需安装 Node.js、Python 或手动配置环境变量。',
  },
  {
    value: 'item-5',
    question: '公司电脑装了透明加密（DLP）软件，或者担心后台批处理清掉 Allegro 界面布局怎么办？',
    answer:
      '针对企业透明加密环境拦截无头后台进程（0xC0000005）的问题，「立创一键建库」「封装库工作台」「iBOM / PCB Diff」全线内置透明加密环境兼容模式，可切换为可见 Allegro 窗口或 GUI 桥接平滑执行；同时所有后台任务均加装 AllegroUiStateGuard 注册表停靠布局护盾，绝不会冲掉你的 Allegro 停靠面板与工具栏布局。',
  },
  {
    value: 'item-6',
    question: '如何更新 BoomFlow？安装版与便携版有什么区别？',
    answer:
      '安装版与便携版内置相同的双源检查更新（优先国内主源 ota.flow.boooom.cn，异常自动回退 GitHub Releases）：安装版支持应用内自动下载、SHA-256 缓存复用、minisign 公钥校验与一键重启升级；免安装便携版将配置、缓存与 WebView2 数据保存在同级 data/ 目录，检测到新版本后自动跳转 GitHub Releases 手动下载最新便携版 ZIP 解压覆盖即可升级（自建 OTA 服务器仅托管安装版）。仓库同时完整保留了 Backend/ Go OTA 服务端，支持企业内网私有部署。',
  },
  {
    value: 'item-7',
    question: 'BoomFlow 会上传我的原理图或 PCB 设计文件吗？',
    answer:
      '绝不会。所有与 OrCAD Capture 和 Allegro 的通信均在你的本机 127.0.0.1 通过 HMAC-SHA256 双向认证完成，全部原理图、PCB、封装与对比数据全程留在本地；仅在检索立创公开元器件或检查软件更新时发起只读请求。',
  },
  {
    value: 'item-8',
    question: '遇到问题、发现 16.6 细节兼容问题或想新增 EDA 小工具怎么办？',
    answer:
      '非常欢迎反馈！你可以直接在 GitHub 仓库提交 Issue 描述使用场景或 Command Window 日志，也可以扫码加入微信 / QQ 用户交流群直接和作者及其他硬件工程师交流。',
  },
]

export function getHomeStructuredData() {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_NAME,
      alternateName: ['BoomFlow Cadence 工具', 'BoomFlow EDA'],
      url: `${SITE_URL}/`,
      inLanguage: 'zh-CN',
      description: SITE_DESCRIPTION,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: SITE_NAME,
      alternateName: 'BoomFlow Cadence SPB 16.6–24.1 PCB 效率工作台',
      description: SITE_DESCRIPTION,
      url: `${SITE_URL}/`,
      downloadUrl: PROJECT_LATEST_RELEASE_URL,
      applicationCategory: 'DesignApplication',
      applicationSubCategory: 'EDA / PCB Design Automation',
      operatingSystem: 'Windows 10, Windows 11',
      softwareRequirements:
        'Cadence SPB 16.6 – 24.1 (OrCAD Capture & Allegro PCB Editor)',
      license: PROJECT_LICENSE_URL,
      isAccessibleForFree: true,
      inLanguage: 'zh-CN',
      screenshot: [
        `${SITE_URL}/showcase/fab-light.png`,
        `${SITE_URL}/showcase/workbenches-light.png`,
        `${SITE_URL}/showcase/lcsc-light.png`,
        `${SITE_URL}/showcase/tools-light.png`,
        `${SITE_URL}/showcase/themes-light.png`,
      ],
      sameAs: [PROJECT_REPO_URL, PROJECT_MCP_REPO_URL],
      author: {
        '@type': 'Person',
        name: '小佬头',
        url: 'https://boooom.cn',
      },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'CNY',
        availability: 'https://schema.org/InStock',
      },
      featureList: [
        'Gerber 一键导出工作台 V2 与大厂级制板工艺图套件（自适应 ANSI/ISO 图框、三色 Shape 叠层/叠孔图、HDI 多钻孔均衡排版与矢量 FAB_DRAWING.pdf）',
        '本地 Allegro 封装库工作台（Footprint Hub）：.dra/.psm 缩略图检索、.pad 焊盘编辑、Datasheet 两点标定叠图、视觉 Diff 与全库体检',
        '交互式位号图（iBOM）与 PCB 全层可视化对比（PCB Diff）：支持内外层铜皮 XOR 叠加、卷帘滑块与单文件离线 HTML 导出',
        'OrCAD Capture 类 Excel 属性管理 & 集成真 .xlsx BOM（默认 / 嘉立创 SMT）、跨页连接体检与双模式位号重新标注',
        '立创商城一键建库：100 mil 网格严格对齐、停产料号器件库召回、合并/独立 .olb、SPB 16.6 step pkg map 与纯 Rust 3D STEP 去标',
        'Allegro ENV 快捷键管理（免重启热同步）、差分过孔挖空、焊盘四角圆角挖空、PCB 配色复用（6 套校准主题）与封装库路径管理',
        'Allegro 真矢量丝印引擎（DirectWrite 矢量字体 B/I/U/反白、SVG/位图、16 种标牌与 L2A/2 原生圆弧）与自定义 SKILL 托管（Beta）',
        '全面兼容 Cadence SPB 16.6 – 24.1 多版本隔离、企业透明加密环境兼容模式、Allegro 注册表布局护盾与国内主源双源高速 OTA',
        '同源开源 boomflow-cadence-mcp，支持 AI Agent 直接读写 Capture 与 Allegro',
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    },
  ]
}
