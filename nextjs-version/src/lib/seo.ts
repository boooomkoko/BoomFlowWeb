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
  'BoomFlow 是一款基于 MIT 协议开源免费的 Windows 桌面效率工作台，原生兼容 Cadence SPB 16.6 – 24.1（Allegro PCB Editor & OrCAD Capture）。零 Node.js / Python 依赖，内置立创商城一键建库与 3D STEP 去标、真矢量丝印、差分过孔挖空、焊盘四角挖空、PCB 配色复用、库路径管理与自定义 SKILL 托管等 18 款工具，并同源开源 boomflow-cadence-mcp 支持 AI 自动化设计。'

export const SITE_KEYWORDS = [
  'BoomFlow',
  'BoomFlow Cadence',
  'Cadence SPB 16.6',
  'OrCAD 16.6',
  'Allegro 16.6',
  'Cadence SPB 17.2',
  'OrCAD Capture',
  'Allegro PCB Editor',
  '立创商城一键建库',
  'EasyEDA 转 OrCAD OLB',
  'STEP 3D 模型去 Logo',
  'Allegro 真矢量丝印',
  'Allegro 差分过孔挖空',
  'Allegro 焊盘四角挖空',
  'Allegro PCB 配色复用',
  'Allegro 封装库路径管理',
  'Cadence SKILL 托管',
  'OrCAD BOM 导出',
  'boomflow-cadence-mcp',
  'Cadence MCP',
  '开源 EDA 工具',
  'Tauri v2',
]

export const OG_IMAGE_PATH = '/showcase/lcsc-light.png'
export const OG_IMAGE_WIDTH = 2400
export const OG_IMAGE_HEIGHT = 1696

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
      '是的。BoomFlow 已采用 MIT 协议在 GitHub 完全开源，包含前端、Rust 后端、Go 桥接服务以及全部明文 SKILL/Tcl 脚本，永久免费、无任何付费墙或功能限制，欢迎提交 PR 共建。',
  },
  {
    value: 'item-2',
    question: '支持哪些 Cadence SPB 版本（包括 16.6 吗）？多版本共存会冲突吗？',
    answer:
      '全面支持 Windows 10 / 11（64 位）上的 Cadence SPB 16.6 – 24.1（含 SPB_16.6 / OrCAD_16.6 32 位 + Tcl 8.4，以及 17.2 / 17.4 / 22.1 / 23.1 / 24.1 64 位版本）。内置多版本自动探测与单版本 PATH 隔离，编译 .olb 时按 PE 位数自动配对 32/64 位 tclsh 与 orDb_Dll_Tcl 并动态探测本机 olb.xsd，杜绝 0xC000007B 与 Schema 报错。',
  },
  {
    value: 'item-3',
    question: '需要额外安装 Node.js 或 Python 环境吗？',
    answer:
      '不需要。BoomFlow 内置纯 Go 标准库静态编译的零依赖原生桥接程序（boomflow_bridge_server.exe），下载安装后一键自动部署桥接即可与 Allegro 和 OrCAD Capture 双向通信，终端电脑无需安装 Node.js、Python 或配置环境变量。',
  },
  {
    value: 'item-4',
    question: '公司电脑装了透明加密（DLP）软件，或者担心后台批处理清掉 Allegro 界面布局怎么办？',
    answer:
      '针对企业透明加密环境拦截无头后台进程（0xC0000005）的问题，立创导出弹窗内置「加密环境兼容模式」，可切换为可见 Allegro 窗口自动编译并退出；同时所有编译任务均加装 AllegroUiStateGuard 注册表停靠布局护盾，绝不会冲掉你的 Allegro 停靠面板与工具栏布局。',
  },
  {
    value: 'item-5',
    question: '如何更新 BoomFlow？支持企业内网私有部署更新吗？',
    answer:
      '客户端内置 Tauri v2 官方签名更新器，默认自动检测 GitHub Releases 的更新包（校验 minisign 公钥并直接展示中文化更新日志），下载完成后点击「应用并重启」即可升级。同时仓库完整保留了 Backend/ Go OTA 后端与 Docker / 1Panel 部署文档，企业团队可轻松切换至自有内网服务器。',
  },
  {
    value: 'item-6',
    question: 'BoomFlow 会上传我的原理图或 PCB 设计文件吗？',
    answer:
      '绝不会。所有与 OrCAD Capture 和 Allegro 的通信均在你的本机 127.0.0.1 通过 HMAC-SHA256 双向认证完成，设计数据全程留在本地；开源版本默认关闭启动统计遥测，仅在检索立创公开元器件或检查 GitHub Releases 更新时发起只读请求。',
  },
  {
    value: 'item-7',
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
        '全面兼容 Cadence SPB 16.6 – 24.1（支持 32 位 16.6 / Tcl 8.4 与 64 位 17.2+ 多版本隔离）',
        '立创商城一键建库：四宫格交互预览、通用原理图符号转换、异形焊盘自动修复与纯 Rust 3D STEP 去 Logo',
        'Allegro 差分过孔挖空与焊盘四角圆角挖空（Manual Void / Keepout）',
        'Allegro PCB 配色复用（6 套实测校准 192 色主题、跨板提取与一键还原）',
        'Allegro 封装库路径可视化管理（保留空格与大小写、失效检测一键清理）',
        'Allegro 真矢量丝印引擎（DirectWrite 矢量字体 B/I/U/反白、SVG/位图、16 种标牌与原生圆弧）',
        '自定义 SKILL 托管（Beta）：导入个人 .il 自动重写 axlForm* 为现代 UI',
        'OrCAD Capture 实时 BOM 导出、按页位号重标注、跨页连接与 DNP/NC 标记',
        '企业透明加密环境兼容模式与 Allegro 注册表布局护盾',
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
