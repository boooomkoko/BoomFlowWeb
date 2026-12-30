#!/usr/bin/env node
/**
 * Build-time synchronization of BoomFlow release notes, Agent-first documentation,
 * complete BoomFlow Plugin SDK v1 raw files (`SKILL.md`, `llms.txt`, `llms-full.txt`,
 * `AGENTS.template.md`, `cookbook.md`, `spb-api-matrix.v1.json`, `boomflow-sdk.d.ts`,
 * `host-sdk-api.md`), and Draft 2020-12 JSON Schemas into BoomFlowWeb for static export.
 */

import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const WEB_ROOT = path.resolve(__dirname, '..')
const DEFAULT_BOOMFLOW_ROOT = path.resolve(WEB_ROOT, '..', '..', 'BoomFlow')
const BOOMFLOW_ROOT = process.env.BOOMFLOW_REPO_DIR
  ? path.resolve(process.env.BOOMFLOW_REPO_DIR)
  : DEFAULT_BOOMFLOW_ROOT

const GITHUB_REPO_URL = 'https://github.com/boooomkoko/BoomFlow'
const GITHUB_BLOB_BASE = `${GITHUB_REPO_URL}/blob/main`
const GITHUB_TREE_BASE = `${GITHUB_REPO_URL}/tree/main`
const SITE_URL = 'https://flow.boooom.cn'

const DATA_DIR = path.join(WEB_ROOT, 'src', 'data')
const RELEASES_DATA_FILE = path.join(DATA_DIR, 'releases.generated.json')
const DOCS_DATA_FILE = path.join(DATA_DIR, 'docs.generated.json')
const PUBLIC_SCHEMAS_DIR = path.join(WEB_ROOT, 'public', 'schemas')
const PUBLIC_SDK_DOCS_DIR = path.join(WEB_ROOT, 'public', 'docs', 'plugin-sdk')

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true })
}

function readTextIfExists(filePath) {
  if (!fs.existsSync(filePath)) return null
  return fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n')
}

function stripLeadingH1(markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  let idx = 0
  while (idx < lines.length && lines[idx].trim() === '') idx += 1
  if (idx < lines.length && /^#\s+/.test(lines[idx].trim())) {
    lines.splice(idx, 1)
    while (idx < lines.length && lines[idx].trim() === '') {
      lines.splice(idx, 1)
    }
  }
  return lines.join('\n').trim()
}

function stripDecorativeLeadingEmoji(text) {
  return text
    .replace(/^[\p{Extended_Pictographic}\p{Emoji_Presentation}\uFE0F\u200D\u2600-\u27BF\s]+/gu, '')
    .trim()
}

function stripInlineMarkdown(text) {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/<\/?kbd>/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function slugifyHeading(text) {
  const cleaned = stripDecorativeLeadingEmoji(stripInlineMarkdown(text))
    .toLowerCase()
    .replace(/[`~!@#$%^&*()+=\[\]{}|\\;:'",.<>/?《》「」【】（）()：；，。、？！·—–]+/g, ' ')
    .trim()
    .replace(/\s+/g, '-')
  return cleaned || 'section'
}

function extractHeadings(markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const headings = []
  const seen = new Map()
  let inCode = false

  for (const raw of lines) {
    const trimmed = raw.trim()
    if (trimmed.startsWith('```')) {
      inCode = !inCode
      continue
    }
    if (inCode) continue
    const match = /^(#{2,3})\s+(.+)$/.exec(trimmed)
    if (!match) continue
    const level = match[1].length
    const text = stripDecorativeLeadingEmoji(stripInlineMarkdown(match[2]))
    const baseId = slugifyHeading(match[2])
    const count = (seen.get(baseId) || 0) + 1
    seen.set(baseId, count)
    const id = count === 1 ? baseId : `${baseId}-${count}`
    headings.push({ level, id, text })
  }
  return headings
}

function parseSemverTag(tag) {
  const m = /^v?(\d+)\.(\d+)\.(\d+)/i.exec(tag.trim())
  if (!m) return null
  return {
    major: Number.parseInt(m[1], 10),
    minor: Number.parseInt(m[2], 10),
    patch: Number.parseInt(m[3], 10),
  }
}

function compareSemverDesc(aTag, bTag) {
  const a = parseSemverTag(aTag)
  const b = parseSemverTag(bTag)
  if (!a && !b) return bTag.localeCompare(aTag)
  if (!a) return 1
  if (!b) return -1
  if (b.major !== a.major) return b.major - a.major
  if (b.minor !== a.minor) return b.minor - a.minor
  return b.patch - a.patch
}

function loadGitTagDates(repoRoot) {
  const map = new Map()
  try {
    const out = execFileSync(
      'git',
      ['-C', repoRoot, 'for-each-ref', '--format=%(refname:short)|%(creatordate:short)', 'refs/tags/v*'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    )
    for (const line of out.split(/\r?\n/)) {
      const [tag, date] = line.split('|')
      if (tag && date) {
        map.set(tag.trim(), date.trim())
      }
    }
  } catch {
    // Fallback to file mtime when git metadata is unavailable
  }
  return map
}

function extractReleaseSummary(markdownWithoutH1) {
  const lines = markdownWithoutH1.split('\n')
  const para = []
  let inCode = false
  for (const raw of lines) {
    const trimmed = raw.trim()
    if (trimmed.startsWith('```')) {
      inCode = !inCode
      continue
    }
    if (inCode) continue
    if (!trimmed) {
      if (para.length > 0) break
      continue
    }
    if (
      trimmed.startsWith('#') ||
      trimmed.startsWith('>') ||
      trimmed.startsWith('---') ||
      trimmed.startsWith('|') ||
      /^[-*+]\s+/.test(trimmed) ||
      /^\d+\.\s+/.test(trimmed)
    ) {
      if (para.length > 0) break
      continue
    }
    para.push(trimmed)
  }
  const plain = stripInlineMarkdown(para.join(' '))
  if (plain.length <= 220) return plain
  return `${plain.slice(0, 217).trimEnd()}…`
}

function rewriteReleaseRelativeLinks(markdown) {
  return markdown.replace(/\]\((?!https?:\/\/|\/|#)([^)\s]+)\)/g, (_, relPath) => {
    const normalized = relPath.replace(/^\.\//, '')
    return `](${GITHUB_BLOB_BASE}/${normalized})`
  })
}

function syncReleases(repoRoot) {
  const releasesDir = path.join(repoRoot, 'docs', 'releases')
  if (!fs.existsSync(releasesDir)) {
    return null
  }
  const tagDates = loadGitTagDates(repoRoot)
  const files = fs
    .readdirSync(releasesDir)
    .filter((f) => /^v\d+\.\d+\.\d+\.md$/i.test(f))

  const tags = files
    .map((f) => f.replace(/\.md$/i, ''))
    .sort(compareSemverDesc)

  const releases = tags.map((tag, index) => {
    const filePath = path.join(releasesDir, `${tag}.md`)
    const raw = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n')
    const parsed = parseSemverTag(tag)
    const version = parsed ? `${parsed.major}.${parsed.minor}.${parsed.patch}` : tag.replace(/^v/i, '')
    const series = parsed ? `${parsed.major}.${parsed.minor}.x` : 'other'
    const body = rewriteReleaseRelativeLinks(stripLeadingH1(raw))
    const summary = extractReleaseSummary(body)
    const headings = extractHeadings(body)
    const highlights = headings
      .filter((h) => h.level === 2)
      .map((h) => h.text)
      .filter((t) => !/^(版本清单|包含提交|全栈验证|升级说明|升级提示)/.test(t))
      .slice(0, 4)

    let date = tagDates.get(tag) || ''
    if (!date) {
      const stat = fs.statSync(filePath)
      date = stat.mtime.toISOString().slice(0, 10)
    }

    return {
      tag,
      version,
      series,
      date,
      isLatest: index === 0,
      isMinorMilestone: parsed ? parsed.patch === 0 : false,
      summary,
      highlights,
      githubReleaseUrl: `${GITHUB_REPO_URL}/releases/tag/${tag}`,
      sourceUrl: `${GITHUB_BLOB_BASE}/docs/releases/${tag}.md`,
      body,
    }
  })

  const seriesCounts = new Map()
  for (const r of releases) {
    seriesCounts.set(r.series, (seriesCounts.get(r.series) || 0) + 1)
  }

  return {
    generatedAt: new Date().toISOString(),
    latestTag: releases[0]?.tag || '',
    latestVersion: releases[0]?.version || '',
    totalCount: releases.length,
    series: Array.from(seriesCounts.entries()).map(([name, count]) => ({ name, count })),
    releases,
  }
}

function generateHostSdkApiDoc(repoRoot) {
  const skillText = readTextIfExists(path.join(repoRoot, 'Cadence', 'allegro', 'tools', 'bf_sdk.il')) || ''
  const tclText = readTextIfExists(path.join(repoRoot, 'Cadence', 'capture', 'tools', 'bf_sdk.tcl')) || ''

  const skillSigs = []
  for (const line of skillText.split('\n')) {
    const m = /^\s*(?:procedure|defun)\s*\(\s*(bf_[A-Za-z0-9_]+\s*\([^)]*\))/.exec(line)
    if (!m) continue
    const sig = m[1].trim()
    if (
      sig.startsWith('bf_sdk_') ||
      sig.startsWith('bf_json_set_err') ||
      sig.startsWith('bf_json_skip_') ||
      sig.startsWith('bf_json_hex_') ||
      sig.startsWith('bf_json_byte_') ||
      sig.startsWith('bf_json_codepoint_') ||
      sig.startsWith('bf_json_parse_string') ||
      sig.startsWith('bf_json_parse_number') ||
      sig.startsWith('bf_json_parse_object') ||
      sig.startsWith('bf_json_parse_array') ||
      sig.startsWith('bf_json_parse_value') ||
      sig.startsWith('bf_json_parse_result')
    ) {
      continue
    }
    skillSigs.push(sig)
  }

  const tclSigs = []
  for (const line of tclText.split('\n')) {
    const m = /^\s*proc\s+(::BoomFlowPlugin::([A-Za-z0-9_]+))\s+(\{[^}]*\})/.exec(line)
    if (!m) continue
    const fullName = m[1]
    const shortName = m[2]
    const params = m[3]
    if (
      shortName.startsWith('_') ||
      ['setDropboxDir', 'registerPlugin', 'unregisterPlugin', 'listPlugins', 'dispatch', 'maybeSpillResponse'].includes(
        shortName
      )
    ) {
      continue
    }
    tclSigs.push(`${fullName} ${params}`)
  }

  return `# BoomFlow Native Host SDK Reference (\`bf_sdk.il\` & \`bf_sdk.tcl\`)

> Auto-extracted directly from \`Cadence/allegro/tools/bf_sdk.il\` and \`Cadence/capture/tools/bf_sdk.tcl\`.
> Use these host helpers ONLY when writing \`execution: "native"\` Allegro SKILL or OrCAD Capture Tcl plugins (prefer managed QuickJS-ng + Canonical IR whenever possible).

## Allegro SKILL Host Helpers (\`bf_sdk.il\`)

\`\`\`skill
${skillSigs.join('\n')}
\`\`\`

## OrCAD Capture Tcl Host Helpers (\`bf_sdk.tcl\`)

\`\`\`tcl
${tclSigs.join('\n')}
\`\`\`
`
}

function syncPublicSchemasAndSdk(repoRoot) {
  const sdkDir = path.join(repoRoot, 'docs', 'plugin-sdk')
  const schemasSrcDir = path.join(sdkDir, 'schemas')
  const jsSdkDir = path.join(repoRoot, 'packages', 'boomflow-sdk')
  const skillDir = path.join(repoRoot, 'skills', 'boomflow-plugin-dev')

  const schemaMap = [
    { src: 'plugin-v1.schema.json', dest: path.join('plugin', 'v1.json') },
    { src: 'ir-board-v1.schema.json', dest: path.join('ir-board', 'v1.json') },
    { src: 'ir-schematic-v1.schema.json', dest: path.join('ir-schematic', 'v1.json') },
    { src: 'mutation-ops-v1.schema.json', dest: path.join('mutation-ops', 'v1.json') },
    { src: 'declarative-form-v1.schema.json', dest: path.join('declarative-form', 'v1.json') },
  ]

  let copiedSchemas = 0
  if (fs.existsSync(schemasSrcDir)) {
    for (const item of schemaMap) {
      const srcPath = path.join(schemasSrcDir, item.src)
      if (!fs.existsSync(srcPath)) continue
      const destPath = path.join(PUBLIC_SCHEMAS_DIR, item.dest)
      ensureDir(path.dirname(destPath))
      fs.copyFileSync(srcPath, destPath)
      copiedSchemas += 1
    }
  }

  ensureDir(PUBLIC_SDK_DOCS_DIR)

  // Clean up deprecated ZIP bundle if present
  const staleZip = path.join(PUBLIC_SDK_DOCS_DIR, 'boomflow-plugin-sdk-v1.zip')
  if (fs.existsSync(staleZip)) {
    fs.unlinkSync(staleZip)
  }

  const rawFiles = [
    { src: path.join(skillDir, 'SKILL.md'), publicName: 'SKILL.md' },
    { src: path.join(sdkDir, 'llms.txt'), publicName: 'llms.txt' },
    { src: path.join(sdkDir, 'llms-full.txt'), publicName: 'llms-full.txt' },
    { src: path.join(sdkDir, 'AGENTS.template.md'), publicName: 'AGENTS.template.md' },
    { src: path.join(sdkDir, 'cookbook.md'), publicName: 'cookbook.md' },
    { src: path.join(sdkDir, 'spb-api-matrix.v1.json'), publicName: 'spb-api-matrix.v1.json' },
    { src: path.join(jsSdkDir, 'src', 'index.d.ts'), publicName: 'boomflow-sdk.d.ts' },
    { src: path.join(jsSdkDir, 'README.md'), publicName: 'boomflow-sdk.md' },
  ]

  let copiedSdkFiles = 0
  for (const item of rawFiles) {
    if (!fs.existsSync(item.src)) continue
    fs.copyFileSync(item.src, path.join(PUBLIC_SDK_DOCS_DIR, item.publicName))
    copiedSdkFiles += 1
  }

  const skillHostApi = path.join(skillDir, 'references', 'host-sdk-api.md')
  if (fs.existsSync(skillHostApi)) {
    fs.copyFileSync(skillHostApi, path.join(PUBLIC_SDK_DOCS_DIR, 'host-sdk-api.md'))
  } else {
    fs.writeFileSync(path.join(PUBLIC_SDK_DOCS_DIR, 'host-sdk-api.md'), generateHostSdkApiDoc(repoRoot), 'utf8')
  }
  copiedSdkFiles += 1

  return { copiedSchemas, copiedSdkFiles }
}

function buildQuickStartDoc() {
  return `## 环境要求

BoomFlow 内置纯 Go 原生桥接程序，**终端电脑无需安装 Node.js、Python、Rust 或 Go**。

| 项目 | 支持范围 | 说明 |
| :--- | :--- | :--- |
| **操作系统** | Windows 10 / 11 (x64) | 支持跟随系统深浅色与多套界面主题 |
| **Cadence SPB 17.2 – 25.1** | 17.2 / 17.4 / 22.1 / 23.1 / 24.1 / 25.1 | 64 位 OrCAD Capture & Allegro PCB，支持多版本并存隔离 |
| **Cadence SPB 16.6** | \`SPB_16.6\` / \`OrCAD_16.6\` | 32 位双端兼容，自动处理 Tcl 8.4 与 3D STEP 绑定 |
| **企业透明加密环境** | 支持兼容模式 | 立创建库、封装库工作台与 iBOM / PCB Diff 均内置兼容模式 |

## 1. 下载与安装

前往 [下载页](/download/) 或 [GitHub Releases](${GITHUB_REPO_URL}/releases/latest) 获取最新版本：

- **Windows 安装版（\`setup.exe\`）**：推荐日常使用，支持自动查新与一键升级。
- **Windows 便携版（\`portable.zip\`）**：解压后双击 \`BoomFlow.exe\` 即可运行，配置保存在同级 \`data/\` 目录，不写系统 \`AppData\`。

## 2. 一键连接 Cadence

1. 启动 BoomFlow，程序会自动扫描本机已安装的 Cadence SPB 路径。
2. 如装有多个版本，可在 **设置页 → Cadence 连接设置** 切换目标版本，点击「一键部署 / 修复桥接」。
3. 重新启动已打开的 **Allegro PCB Editor** 或 **OrCAD Capture**，待窗口底部状态栏显示「已连接」即可开始使用。

> [!TIP]
> 每次升级 BoomFlow 版本后，建议回到 **设置页 → Cadence 连接设置** 再点一次「修复桥接」并重启 Cadence，确保最新脚本立即生效。

## 3. 开启插件市场与常用快捷键

- **全局快搜**：按下 <kbd>Ctrl</kbd>+<kbd>K</kbd> 支持中文名、英文缩写与拼音首字母检索工具。
- **宽窄窗口切换**：平时以 \`400px\` 侧边栏贴边使用，随时点击顶栏按钮展开宽屏工作台。
- **开启插件市场**：\`v0.4.2+\` 默认开启首页「插件市场」标签，支持在线安装 [插件广场](/plugins/) 扩展、导入本地 \`.bfpkg\` 包，或点击 **「挂载开发目录」** 一键热重载调试本地插件（也可在设置页随时关闭）。
- **安全模式排障**：如第三方原生脚本出现异常，可启动时按住 <kbd>Shift</kbd>、附加 \`--safe-mode\`，或在系统托盘选择「以安全模式重启」临时禁用插件。
`
}

function buildMcpIntegrationDoc() {
  return `## 两种 AI Agent 协作方式

| 使用目标 | 推荐方式 | 说明 |
| :--- | :--- | :--- |
| **开发 BoomFlow 插件** | 一行安装 Agent Skill（\`npx skills add boooomkoko/BoomFlow\`）+ \`bfpm\` CLI | Agent 完整掌握全部 14 份 SDK 契约、实时校验并打包 \`.bfpkg\` |
| **让 AI 直接读写原理图 / PCB** | 安装姐妹项目 [boomflow-cadence-mcp](https://github.com/boooomkoko/boomflow-cadence-mcp) | 独立纯 Go MCP Server，直接读查 Capture 原理图与 Allegro PCB |

## 1. BoomFlow 桌面端内置本地 MCP 网关

在 BoomFlow 桌面端开启插件运行时后，应用会在本机启动受当前 Windows 用户 SID 保护的 Named Pipe MCP 服务端（\`\\\\.\\pipe\\boomflow-<SID>-mcp\`），配套提供零依赖代理 \`boomflow-mcp-proxy\` 供 stdio 型 Agent（Antigravity、Claude Code、Cursor、Codex、Windsurf）接入。

内置网关自带 4 个离线插件开发辅助工具，Agent 可直接调用而无需手工翻文档：

- \`boomflow_dev.search_api\`：检索 SPB 16.6 – 25.1 API 兼容矩阵（\`spb-api-matrix.v1.json\`）
- \`boomflow_dev.get_recipe\`：按场景拉取官方开发配方（\`cookbook.md\`）
- \`boomflow_dev.validate_manifest\`：按 Draft 2020-12 Schema 校验 \`boomflow-plugin.json\`
- \`boomflow_dev.check_plugin\`：执行静态安全与 SPB 兼容性扫描

> [!IMPORTANT]
> **防无人值守改板**：通过 MCP 调用任何写板/改原理图命令时，桌面端会强制返回 \`CONFIRMATION_REQUIRED\` 与冻结的 \`planId\`，必须在 BoomFlow 桌面界面预览差异并由你点击确认后才会落盘。

## 2. 直接用 AI 读写 Cadence（boomflow-cadence-mcp）

如果需要让 AI 直接分析原理图电源域、对照芯片 Datasheet 批量改引脚或自动重绘系统框图，建议同步安装开源姐妹项目 [boooomkoko/boomflow-cadence-mcp](https://github.com/boooomkoko/boomflow-cadence-mcp)。它与 BoomFlow 桌面端可同时运行，互不冲突。
`
}

function buildAgentPluginQuickstartDoc() {
  return `> **不要手写残缺的 Prompt 去哄 Agent**——BoomFlow 插件 SDK 由 **Agent Skill（完整 14 份契约）** + **\`bfpm\` 命令行工具** + **\`@boomflow/sdk\`** 组成。装一次 Skill 与 \`bfpm\`，以后在 Antigravity、Claude Code、Cursor、Codex 或 Trae 里直接提业务需求即可，零约束遗漏。

## 第 1 步：给 AI Agent 装上 BoomFlow 插件开发 Skill

在终端执行一行命令，自动将 [\`skills/boomflow-plugin-dev/\`](${GITHUB_TREE_BASE}/skills/boomflow-plugin-dev)（含 \`SKILL.md\` 与全部 13 份参考契约/Schema）安装到你的 Agent：

\`\`\`bash
npx skills add boooomkoko/BoomFlow
\`\`\`

> [!TIP]
> 如果不想安装本地 Skill，直接把在线完整入口 [\`${SITE_URL}/docs/plugin-sdk/SKILL.md\`](/docs/plugin-sdk/SKILL.md) 贴给支持联网的 Agent 即可——里面完整索引了全部 14 份契约地址与验证门禁，Agent 会按需拉取。

---

## 第 2 步：安装 \`bfpm\` CLI（可选，用于自动校验、测试与打包）

\`bfpm\` 是官方插件命令行工具，负责给 Agent 提供结构化的安全扫描（\`check\`）、离线沙箱测试（\`test\`）、主题预览（\`preview\`）与 \`.bfpkg\` 打包（\`pack\`）。安装 Rust 后可从开源仓库一行编译安装：

\`\`\`pwsh
git clone https://github.com/boooomkoko/BoomFlow.git
cargo install --path BoomFlow/Frontend/src-tauri/crates/bfpm
\`\`\`

---

## 第 3 步：初始化并在 Agent 里直接提需求

用 \`bfpm init\` 创建工程——它会自动在项目根目录写入 **多端通用规则文件**（\`AGENTS.md\`、\`CLAUDE.md\`、\`SKILL.md\`、\`.cursor/rules/boomflow-plugin.mdc\`、\`.trae/rules/boomflow-plugin.md\`）与测试夹具：

\`\`\`pwsh
# 初始化一个带声明式参数表单与测试夹具的 QuickJS 插件（最推荐）
bfpm init --template declarative --publisher yourname --name via-audit
\`\`\`

用你的 AI Agent 打开 \`yourname.via-audit\` 目录，像跟同事沟通一样直接说业务需求即可，例如：

- 「统计当前 Allegro PCB 所有过孔的钻孔尺寸分布，支持按阈值筛选并高亮超限过孔，补齐测试夹具后跑通 \`bfpm check\`、\`bfpm test\` 并打包成 \`.bfpkg\`」
- 「做一个隔离 WebUI 插件，点击按钮通过 \`bf.command.invoke()\` 调用本插件声明的 OrCAD Capture 原生 Tcl 脚本批量检查并定位器件，用 \`bf.dialog.saveFile()\` 导出报告」
- 「把这份 Allegro 配色方案做成零代码 \`asset\` 插件并打包成 \`.bfpkg\`」

Agent 会自动按 Skill 规则走完标准自检闭环：

\`\`\`pwsh
bfpm check ./yourname.via-audit --json                    # 清单、权限、纯 ASCII 与 SPB 兼容性扫描
bfpm test ./yourname.via-audit --json                     # 离线跑表单与 QuickJS 夹具断言
bfpm preview ./yourname.via-audit --no-screenshot --json  # 若带 WebUI，校验 7 套主题 × 宽窄屏
bfpm pack ./yourname.via-audit -o dist/yourname.via-audit-0.1.0.bfpkg --json
\`\`\`

---

## 第 4 步：在 BoomFlow 桌面端本地联调热重载与验收（\`v0.4.6+\`）

1. **开发期免打包热重载（推荐）**：切到首页 **插件市场** 标签页，点击 **挂载开发目录（Mount Dev Folder）** 选中插件源码目录并确认权限；修改前端 UI、脚本或清单后，点击 WebUI 顶栏 **热重载 Dev（Hot Reload Dev）** 一键刷新——若权限/风险/作用域未升级则免重弹窗授权，若发生升级则自动回到确认流。
2. **发布前打包验收**：运行 \`bfpm pack\` 生成 \`.bfpkg\`，通过 **从本地 \`.bfpkg\` 安装** 实机走一遍完整打包与权限体验。

---

## 完整 SDK v1 在线契约清单（全部 14 份，供 Agent 自动按需拉取）

| 类别 | 文件 | 用途 |
| :--- | :--- | :--- |
| **Agent Skill** | [\`SKILL.md\`](/docs/plugin-sdk/SKILL.md) | 唯一完整入口（同步自 \`skills/boomflow-plugin-dev/SKILL.md\`） |
| **硬性规则** | [\`AGENTS.template.md\`](/docs/plugin-sdk/AGENTS.template.md) | 架构、安全、纯 7-bit ASCII、Tcl 8.4 与 WebUI 隔离红线 |
| **SDK 文档** | [\`llms.txt\`](/docs/plugin-sdk/llms.txt) · [\`llms-full.txt\`](/docs/plugin-sdk/llms-full.txt) | SDK 精简索引与单文件完整技术上下文 |
| **代码配方** | [\`cookbook.md\`](/docs/plugin-sdk/cookbook.md) | 覆盖 IR、MutationOps、Hooks、WebUI、SKILL/Tcl 的完整代码配方 |
| **兼容矩阵** | [\`spb-api-matrix.v1.json\`](/docs/plugin-sdk/spb-api-matrix.v1.json) | Cadence SPB 16.6 – 25.1 API 支持版本、License 档位与参数矩阵 |
| **WebUI SDK** | [\`boomflow-sdk.d.ts\`](/docs/plugin-sdk/boomflow-sdk.d.ts) · [\`boomflow-sdk.md\`](/docs/plugin-sdk/boomflow-sdk.md) | \`@boomflow/sdk\` 完整 TypeScript 类型定义与 Mock Host 说明 |
| **宿主脚本 API** | [\`host-sdk-api.md\`](/docs/plugin-sdk/host-sdk-api.md) | \`bf_sdk.il\`（Allegro）与 \`bf_sdk.tcl\`（Capture）公开辅助函数签名 |
| **JSON Schemas** | [Manifest v1](/schemas/plugin/v1.json) · [Board IR](/schemas/ir-board/v1.json) · [Schematic IR](/schemas/ir-schematic/v1.json) · [MutationOps](/schemas/mutation-ops/v1.json) · [Declarative Form](/schemas/declarative-form/v1.json) | 5 套 Draft 2020-12 强类型校验 Schema |
`
}

function buildPluginArchitectureDoc() {
  return `> 本页帮你快速建立全局心智模型；具体编码时直接让装好 [BoomFlow Skill](/docs/plugin-sdk/) 的 Agent 遵循底层 Schema 与规则文件即可。

## 1. 四种插件形态怎么选

按安全边界与维护成本从低到高分为 4 种形态，**优先选前两种，最稳定且跨 SPB 16.6 – 25.1 零踩坑**：

| 形态（\`--template\`） | 运行方式 | 适用场景 | 权限级别 |
| :--- | :--- | :--- | :--- |
| **数据资产（\`asset\`）** | 零代码纯 JSON | 往 5 大槽位注册预设：\`colorTheme\`（配色）、\`envShortcuts\`（快捷键）、\`fabPreset\`（板厂预设）、\`qaProfile\`（QA 阈值）、\`bomTemplate\`（BOM 模板） | 最低（只读预设，应用前预览差异） |
| **受控沙箱（\`logic-quickjs\`）** | QuickJS-ng 沙箱 + 声明式表单 | 读取标准化 **Board IR / Schematic IR** 输出统计报告，或提出 \`MutationOps[]\` 交给宿主「预览 → 备份 → 确认落盘」 | 低（无文件/网络/进程权限） |
| **隔离界面（\`webui\`）** | \`bfplugin://\` 全视口沙箱 iframe + \`@boomflow/sdk\` v1.1 | 自定义交互工作台（无 \`540px\` 高度上限、自动同步 7 套 shadcn 主题）；支持 \`bf.command.invoke\` 直调本插件声明的 Capture Tcl / Allegro SKILL、宿主确认落盘、高亮、文件/对话框、实时会话事件、画布拾取与热重载 | 低（仅走受控 \`postMessage\` RPC） |
| **原生脚本（\`script-skill\` / \`script-tcl\`）** | Allegro SKILL / Capture Tcl 8.4 | 仅在 Canonical IR 无法覆盖时使用，调用 \`bf_sdk.il\` / \`bf_sdk.tcl\` 宿主辅助库 | 高（运行在 EDA 进程内，安装时显式提示） |

---

## 2. 插件目录与 \`boomflow-plugin.json\` 结构

\`\`\`text
yourname.my-tool/
├─ boomflow-plugin.json     # 插件清单（必须带 $schema 与最小权限声明）
├─ src/index.js             # QuickJS 入口，导出 plan(ctx)
├─ forms/main.form.json     # 声明式表单（14 种控件 + 4 种结果视图，免写前端）
├─ schemas/params.json      # 参数校验 Schema
├─ tests/fixtures/          # 离线夹具 JSON（供 bfpm test 自动验证）
├─ locales/zh.json          # 中英文文案
└─ README.md                # 自动展示在官网与桌面端详情页
\`\`\`

核心清单字段示例（完整规范见 [Manifest v1 Schema](/schemas/plugin/v1.json)）：

\`\`\`json
{
  "$schema": "https://flow.boooom.cn/schemas/plugin/v1.json",
  "id": "yourname.my-tool",
  "version": "0.1.0",
  "publisher": "yourname",
  "displayName": { "zh": "我的 PCB 小工具", "en": "My PCB Tool" },
  "description": { "zh": "一句话说明解决什么画板痛点", "en": "Short description" },
  "license": "MIT",
  "engines": { "boomflow": ">=0.4.0", "pluginApi": 1, "allegro": ">=16.6 <=25.1", "capture": null },
  "requiresCapabilities": ["ir.board.v1", "sandbox.quickjs.v1"],
  "activation": ["onTool"],
  "permissions": { "allegro.read": "读取当前板卡网络与过孔信息" },
  "contributes": {
    "surfaces": [{
      "type": "tool-page",
      "id": "main",
      "category": "allegro",
      "renderer": "declarative",
      "form": "forms/main.form.json",
      "command": "yourname_my_tool_run"
    }],
    "commands": [{
      "id": "yourname_my_tool_run",
      "host": "allegro",
      "runtime": "quickjs",
      "entry": "src/index.js",
      "execution": "managed",
      "permissions": ["allegro.read"],
      "ir": ["designMeta", "stackup", "nets", "vias"]
    }]
  }
}
\`\`\`

---

## 3. QuickJS-ng 沙箱与 \`Plan → Preview → Apply\`

在 \`src/index.js\` 中导出纯函数 \`plan(ctx)\`：

- **输入 \`ctx\`**：\`ctx.ir\`（只读 Board IR 或 Schematic IR 快照）、\`ctx.args\`（表单参数）、\`ctx.commandId\`。
- **内置助手**：\`console.{log,warn,error}\` 与单位换算 \`bf.{version,toMm,fromMm,toDbUnits,fromDbUnits}\`。
- **返回值**：\`{ summary, operations, report }\`。\`operations\` 支持 6 种标准写入/高亮原语（见 [MutationOps v1 Schema](/schemas/mutation-ops/v1.json)）：
  - \`highlightItems.v1\`（临时高亮/聚焦，**无需写权限**）
  - \`moveRefdes.v1\`（带坐标与锁定位号前置条件的位号移动）
  - \`createVia.v1\`（创建过孔）
  - \`addKeepout.v1\`（添加禁布区多边形）
  - \`createDiffPair.v1\`（创建差分对）
  - \`setPartProp.v1\`（修改 Capture 实例/Occurrence 属性）

---

## 4. 隔离 WebUI（\`@boomflow/sdk\` v1.1）、四大宿主 Hook 与原生宿主库

- **WebUI 插件完整 RPC（\`v0.4.6+\`）**：在 \`ui/index.html\` 中使用 \`@boomflow/sdk\`（完整类型见 [\`boomflow-sdk.d.ts\`](/docs/plugin-sdk/boomflow-sdk.d.ts)），全视口弹性布局并自动同步 7 套 shadcn 主题与中英文语言：
  - **IR 与持久化**：\`bf.ready()\`、\`bf.ir.getBoard()\`、\`bf.ir.getSchematic()\`、\`bf.storage.{get,set,delete,list,usage}\`
  - **命令直调、确认落盘与高亮**：\`bf.command.invoke(commandId, args, options)\`（直调本插件声明的 OrCAD Capture 原生 Tcl / Allegro 原生 SKILL / 只读托管命令）、\`bf.command.cancel(requestId?)\`（联动 \`bf_should_cancel()\`）、\`bf.command.plan()\` + \`bf.command.getPlan()\` + \`bf.command.requestApply(planId)\`（由桌面宿主弹出 \`PlanPreviewDialog\` 经用户审核确认后才落盘）、\`bf.view.highlight(objectKeys, options)\`（免写确认直接定位高亮）
  - **原生文件对话框与作用域文件代理**：\`bf.dialog.{openFile,saveFile}\` 与 \`bf.fs.{readText,writeText,listDir,stat}\`（路径限定 \`$designDir\` / \`$pluginData\` / \`$tempDir\`，防穿越、重解析点拦截与配额限制）
  - **实时 EDA 会话与异步画布拾取**：\`bf.eda.{getSessions,getContext,onEvent}\`、\`bf.pick.{start,cancel,onEvent}\`
  - **桌面交互与开发效率**：\`bf.clipboard.{readText,writeText}\`、\`bf.ui.toast()\`、\`bf.locale.{get,onChange}\`、\`bf.host.{openExternal,revealInExplorer}\`；桌面端内置「挂载开发目录」与 WebUI 顶栏一键「热重载 Dev」
- **四大宿主生命周期 Hook（\`v0.4.6+\` 全部实装）**：
  - \`check:design_qa\`：在 Design QA 体检台执行检查时聚合插件自定义规则结果
  - \`before:gerber.export\`：在 Gerber / 钻孔导出前执行插件预检与可选阻断
  - \`before:bom.export\`：在 OrCAD Capture BOM 导出前执行插件合规核验
  - \`enrich:capture.hoverCard\`：在 OrCAD Capture 悬浮属性卡中异步注入插件扩展元信息
- **原生 SKILL / Tcl 插件**：宿主预置了 \`bf_sdk.il\` 与 \`bf_sdk.tcl\` 辅助库（完整函数签名见 [\`host-sdk-api.md\`](/docs/plugin-sdk/host-sdk-api.md)），提供统一单位换算、取消轮询、多命令合并注册、事务封装、备份与托管 DBO 迭代器。

---

## 5. 五条硬性安全与兼容红线（\`bfpm check\` 自动强制）

1. **沙箱隔离**：QuickJS 禁止 \`fs\`/\`os\`/\`process\`/\`fetch\`/\`require\`，受控命令禁止声明 \`applyFunction\`；叠层 \`thicknessMm === null\` 绝不按 \`0\` 伪造。
2. **WebUI 隔离**：禁止 \`localStorage\`/\`sessionStorage\`/\`indexedDB\`、禁止直连 \`fetch\` 或 \`localhost\`/\`__TAURI_INTERNALS__\`；状态、命令、文件、剪贴板与外链一律走 \`@boomflow/sdk\`（\`bf.storage\` / \`bf.command.*\` / \`bf.dialog.*\` / \`bf.fs.*\` / \`bf.host.openExternal\`），且仅允许调用自身清单声明的命令。
3. **纯 7-bit ASCII**：所有 \`.il\`/\`.ils\`/\`.tcl\` 文件（含注释）严格纯 ASCII 兼容 SPB 16.6，中文文案放 \`locales/zh.json\`。
4. **命名空间与 Tcl 8.4**：SKILL 符号前缀 \`<publisher>_<name>_\`、长循环轮询 \`bf_should_cancel()\`；Capture Tcl 包在 \`namespace eval ::BoomFlowPlugin::<publisher>_<name>\` 且兼容 Tcl 8.4（禁用 \`{*}\` 与 \`clock milliseconds\`）。
5. **最小权限**：每项权限写清用途，命令级 \`permissions\` 必须是包级权限的子集。
`
}

function buildPluginCookbookDoc() {
  return `> 前提：先按 [使用完整 SDK 上手](/docs/plugin-sdk/) 安装好 Skill（\`npx skills add boooomkoko/BoomFlow\`）或用 \`bfpm init\` 初始化工程。完整约束与 Schema 已全部生效，开发时直接向 Agent 提业务需求即可，无需每次手抄规则。

完整底层英文代码配方见 [\`cookbook.md\` 原文](/docs/plugin-sdk/cookbook.md)，全部官方示范插件源码位于 [\`plugins-catalog/plugins\`](${GITHUB_TREE_BASE}/plugins-catalog/plugins)。

---

## 场景 1：零代码资产插件（\`asset\`）

适合分享 Allegro 配色、ENV 快捷键、板厂 Gerber 预设、Design QA 阈值或 BOM 字段映射，**零逻辑代码**。

- **直接对 Agent 说**：「按 BoomFlow SDK 的 \`asset\` 模板创建插件 \`acme.jlc-4l-theme\`，槽位选 \`colorTheme\`，写入下面这套图层配色并跑通 \`bfpm check\` 和 \`bfpm pack\`。」
- **官方参考源码**：
  - 配色预设：[\`boomflow.altium-dark-theme\`](${GITHUB_TREE_BASE}/plugins-catalog/plugins/boomflow.altium-dark-theme)
  - 快捷键包：[\`boomflow.ad-shortcuts-pack\`](${GITHUB_TREE_BASE}/plugins-catalog/plugins/boomflow.ad-shortcuts-pack)
  - 板厂 / QA / BOM：[\`boomflow.jlc-hdi-fab-preset\`](${GITHUB_TREE_BASE}/plugins-catalog/plugins/boomflow.jlc-hdi-fab-preset)、[\`boomflow.ipc-class3-qa-profile\`](${GITHUB_TREE_BASE}/plugins-catalog/plugins/boomflow.ipc-class3-qa-profile)、[\`boomflow.lcsc-smt-bom-template\`](${GITHUB_TREE_BASE}/plugins-catalog/plugins/boomflow.lcsc-smt-bom-template)

---

## 场景 2：只读板卡/原理图分析插件（\`logic-quickjs\`）

适合走线长度统计、过孔分布、器件清点等分析报告工具，搭配声明式表单（\`forms/main.form.json\`）免写前端。

- **直接对 Agent 说**：「按 \`logic-quickjs\` 模板写一个只读分析插件：统计每个网络的平面走线与过孔 Z 轴长度，支持按网络前缀过滤并高亮 Top 5 最长网络，补齐离线夹具并跑通 \`bfpm check\` 和 \`bfpm test\`。」
- **最小逻辑骨架（\`src/index.js\`）**：

\`\`\`js
function plan(ctx) {
  const ir = ctx.ir || {};
  const prefix = String((ctx.args && ctx.args.netPrefix) || "").trim();
  const units = ir.units || "mil";
  const accuracy = typeof ir.accuracy === "number" ? ir.accuracy : 2;

  const rows = (ir.tracks || [])
    .filter((t) => !prefix || String(t.net || "").startsWith(prefix))
    .map((t) => ({
      net: t.net,
      lengthMm: Number(
        bf.fromDbUnits(Math.hypot(t.x2Db - t.x1Db, t.y2Db - t.y1Db), units, accuracy, "mm").toFixed(3)
      ),
    }));

  return { summary: \`共分析 \${rows.length} 段走线\`, operations: [], report: { rows } };
}

module.exports = { plan };
\`\`\`

- **官方参考源码**：[\`boomflow.trace-length-report\`](${GITHUB_TREE_BASE}/plugins-catalog/plugins/boomflow.trace-length-report)

---

## 场景 3：安全改板提案插件（\`logic-quickjs\` + \`MutationOps\`）

适合位号对齐、批量建差分对、补禁布区、修改原理图属性等写操作。插件只返回确定性的 \`MutationOps[]\`，预览、备份、锁定位号拦截与撤销全部由 BoomFlow 宿主接管。

- **直接对 Agent 说**：「按受控沙箱模式写一个位号对齐插件，只为未锁定器件产出带 \`expect\` 前置条件的 \`moveRefdes.v1\` 与 \`highlightItems.v1\` 预览，写好离线夹具测试并跑通 \`bfpm check\` 和 \`bfpm test\`。」
- **官方参考源码**：
  - 位号对齐：[\`boomflow.refdes-align\`](${GITHUB_TREE_BASE}/plugins-catalog/plugins/boomflow.refdes-align)
  - 差分对自动识别：[\`boomflow.diffpair-auto-detect\`](${GITHUB_TREE_BASE}/plugins-catalog/plugins/boomflow.diffpair-auto-detect)
  - Hooks 增强（悬停卡片 + QA 核验）：[\`boomflow.erp-part-enricher\`](${GITHUB_TREE_BASE}/plugins-catalog/plugins/boomflow.erp-part-enricher)

---

## 场景 4：自定义 WebUI 面板（含直调 Capture Tcl / Allegro SKILL）与原生脚本

- **自定义交互页面（\`webui\`，\`v0.4.6+\` 全能力开放）**：  
  直接让 Agent 按 \`webui\` 模板结合 [\`boomflow-sdk.d.ts\`](/docs/plugin-sdk/boomflow-sdk.d.ts) 构建 \`ui/index.html\`：支持在按钮事件中通过 \`bf.command.invoke()\` 直接触发同插件声明的 **OrCAD Capture 原生 Tcl** 或 **Allegro 原生 SKILL**（搭配 \`bf.command.cancel()\` 取消）、通过 \`bf.command.requestApply()\` 唤起宿主确认弹窗安全落盘、通过 \`bf.view.highlight()\` 免确认聚焦、通过 \`bf.dialog.*\` / \`bf.fs.*\` 读写设计目录文件，以及通过 \`bf.eda.*\` / \`bf.pick.*\` 实时联动画布；开发期可在插件市场直接 **挂载开发目录** 并用顶栏 **热重载 Dev** 快速调试，再跑 \`bfpm preview --no-screenshot --json\` 校验 7 套主题与 \`400px\` / \`1080px\` 布局。  
  官方参考：[\`boomflow.bom-netlist-diff\`](${GITHUB_TREE_BASE}/plugins-catalog/plugins/boomflow.bom-netlist-diff)
- **原生 SKILL / Tcl（\`script-skill\` / \`script-tcl\`）**：  
  Skill 已内置 [\`spb-api-matrix.v1.json\`](/docs/plugin-sdk/spb-api-matrix.v1.json) 和 [\`host-sdk-api.md\`](/docs/plugin-sdk/host-sdk-api.md)，Agent 会自动核验 SPB 16.6–25.1 兼容性并保持纯 7-bit ASCII 与 Tcl 8.4 规范；Capture Tcl 插件支持同插件多命令合并注册与提交后自动刷新 IR 缓存。  
  官方参考：[\`boomflow.teardrop-assistant\`](${GITHUB_TREE_BASE}/plugins-catalog/plugins/boomflow.teardrop-assistant)、[\`boomflow.quick-net-inspector\`](${GITHUB_TREE_BASE}/plugins-catalog/plugins/boomflow.quick-net-inspector)、[\`boomflow.capture-pdf-smart-export\`](${GITHUB_TREE_BASE}/plugins-catalog/plugins/boomflow.capture-pdf-smart-export)
`
}

function buildPluginPublishDoc() {
  return `## 上架机制

BoomFlow 插件市场采用 **GitHub 驱动 + 官网纯静态分发**（无需单独注册站内账号）：

- 插件所有权直接绑定你的 **GitHub 数字 \`user_id\`**（改用户名不丢归属）；
- 合入主仓库 \`plugins-catalog/\` 后，官网 [\`/plugins/\`](/plugins/) 与静态索引 [\`/plugins/index.json\`](/plugins/index.json) 自动同步，桌面端即可一键安装（并内置 \`cdn.jsdelivr.net\` 自动镜像回退）。

---

## 第 1 步：跑完发布前 5 道门禁

把源码推到公开 GitHub 仓库前，让 Agent 执行完整发布门禁与打包校验：

\`\`\`pwsh
bfpm check ./yourname.my-tool --json
bfpm test ./yourname.my-tool --json
bfpm pack ./yourname.my-tool -o dist/yourname.my-tool-0.1.0.bfpkg --json
bfpm inspect dist/yourname.my-tool-0.1.0.bfpkg --json
bfpm publish ./yourname.my-tool --dry-run --out dist --publisher-id github:YOUR_GITHUB_NUMERIC_ID --json
\`\`\`

| 门禁项 | 核验内容（对应官网插件详情页「评分卡」） |
| :--- | :--- |
| **Manifest v1 Schema** | 严格符合 \`https://flow.boooom.cn/schemas/plugin/v1.json\` |
| **静态安全与 ASCII** | 无越权系统/网络/存储调用；SKILL 与 Tcl 纯 7-bit ASCII 兼容 SPB 16.6 |
| **包体与哈希完整性** | 确定性打包、SHA-256 校验、防 Zip-Slip / Zip-Bomb 与软链拦截 |
| **最小权限边界** | 命令级权限为包级权限子集，原生或加密产物如实标注风险等级 |
| **文档与源码可溯源** | 附带清晰 \`README.md\`、开源协议与可公开追溯的 GitHub 仓库 |

---

## 第 2 步：补充截图与 \`README.md\`（推荐）

- 插件根目录的 \`README.md\` 会自动渲染为官网插件详情页正文。
- 如在根目录放置 \`cover.png\`（16:10）或 \`screenshots/*.png\`，官网卡片和详情页画廊将优先展示你的真实界面截图。

---

## 第 3 步：推送仓库并一键提交表单

1. 将插件推到公开 GitHub 仓库并打版本 Tag（如 \`v0.1.0\`）。
2. 打开 [提交插件表单](${GITHUB_REPO_URL}/issues/new?template=submit-plugin.yml)，填写插件 ID、仓库 URL 与版本 Tag。
3. CI 自动化校验与维护者合入 \`plugins-catalog/\` 后即自动上线。

> [!TIP]
> 公司内部专用插件无需公开上架——直接把 \`bfpm pack\` 生成的 \`.bfpkg\` 发给同事，在 BoomFlow 桌面端「插件市场 → 从本地 \`.bfpkg\` 安装」即可离线使用。
`
}

function syncDocs(repoRoot) {
  const groups = [
    { id: 'getting-started', label: '快速上手' },
    { id: 'plugins', label: '插件开发' },
  ]

  const pages = []

  const addPage = ({ slug, group, title, shortTitle, description, sourceUrl, rawUrl, body }) => {
    const cleanBody = stripLeadingH1(body)
    pages.push({
      slug,
      group,
      title,
      shortTitle: shortTitle || title,
      description,
      sourceUrl,
      rawUrl: rawUrl || null,
      headings: extractHeadings(cleanBody),
      body: cleanBody,
    })
  }

  addPage({
    slug: 'quick-start',
    group: 'getting-started',
    title: '安装与连接 Cadence',
    shortTitle: '安装与连接 Cadence',
    description:
      '三步完成 BoomFlow 安装、自动探测 Cadence SPB 16.6 – 25.1 桥接并开启插件市场。',
    sourceUrl: `${GITHUB_BLOB_BASE}/README.md`,
    body: buildQuickStartDoc(),
  })

  addPage({
    slug: 'mcp-integration',
    group: 'getting-started',
    title: '在 Agent 中连接 Cadence（MCP）',
    shortTitle: 'Agent 与 MCP 联动',
    description:
      '了解 BoomFlow 桌面端内置本地 MCP 网关与 boomflow-cadence-mcp 两种 AI 协作方式。',
    sourceUrl: `${GITHUB_BLOB_BASE}/README.md`,
    body: buildMcpIntegrationDoc(),
  })

  addPage({
    slug: 'plugin-sdk',
    group: 'plugins',
    title: '使用完整 SDK 开发插件',
    shortTitle: '使用完整 SDK 上手',
    description:
      '一行安装 BoomFlow Agent Skill 与 bfpm CLI，让 Antigravity / Claude Code / Cursor 零约束遗漏地开发、校验与打包插件。',
    sourceUrl: `${GITHUB_TREE_BASE}/skills/boomflow-plugin-dev`,
    rawUrl: '/docs/plugin-sdk/SKILL.md',
    body: buildAgentPluginQuickstartDoc(),
  })

  addPage({
    slug: 'plugin-architecture',
    group: 'plugins',
    title: 'SDK 能力与形态速查',
    shortTitle: 'SDK 能力与形态速查',
    description:
      '一页看懂 4 种插件形态选型、boomflow-plugin.json 结构、QuickJS 沙箱、MutationOps、@boomflow/sdk v1.1 完整 RPC、4 大宿主 Hook 与 5 条安全红线。',
    sourceUrl: `${GITHUB_BLOB_BASE}/docs/plugin-sdk/llms.txt`,
    rawUrl: '/docs/plugin-sdk/llms-full.txt',
    body: buildPluginArchitectureDoc(),
  })

  addPage({
    slug: 'plugin-cookbook',
    group: 'plugins',
    title: '常见场景与官方参考源码',
    shortTitle: '常见场景与参考源码',
    description:
      '安装完整 Skill 后，按零代码资产、只读板卡分析、安全改板提案、自定义 WebUI 与原生 SKILL/Tcl 4 类场景快速交付插件。',
    sourceUrl: `${GITHUB_BLOB_BASE}/docs/plugin-sdk/cookbook.md`,
    rawUrl: '/docs/plugin-sdk/cookbook.md',
    body: buildPluginCookbookDoc(),
  })

  addPage({
    slug: 'plugin-publish',
    group: 'plugins',
    title: '测试、打包与上架插件市场',
    shortTitle: '测试、打包与上架',
    description:
      '运行 bfpm 5 道发布门禁、打包 .bfpkg 本地验收，并通过 GitHub 表单一键提交上架。',
    sourceUrl: `${GITHUB_REPO_URL}/issues/new?template=submit-plugin.yml`,
    body: buildPluginPublishDoc(),
  })

  return {
    generatedAt: new Date().toISOString(),
    defaultSlug: pages[0]?.slug || 'quick-start',
    groups,
    pages,
    schemas: [
      { label: 'Manifest v1', href: '/schemas/plugin/v1.json' },
      { label: 'Board IR v1', href: '/schemas/ir-board/v1.json' },
      { label: 'Schematic IR v1', href: '/schemas/ir-schematic/v1.json' },
      { label: 'MutationOps v1', href: '/schemas/mutation-ops/v1.json' },
      { label: 'Declarative Form v1', href: '/schemas/declarative-form/v1.json' },
    ],
  }
}

function main() {
  if (!fs.existsSync(BOOMFLOW_ROOT)) {
    if (fs.existsSync(RELEASES_DATA_FILE) && fs.existsSync(DOCS_DATA_FILE)) {
      console.warn(
        `[sync-site-content] Source BoomFlow repo not found at ${BOOMFLOW_ROOT}; keeping existing generated docs & releases.`
      )
      return
    }
    throw new Error(
      `[sync-site-content] BoomFlow source repo not found at ${BOOMFLOW_ROOT}. Set BOOMFLOW_REPO_DIR or commit generated data.`
    )
  }

  ensureDir(DATA_DIR)

  const releasesData = syncReleases(BOOMFLOW_ROOT)
  if (releasesData) {
    fs.writeFileSync(RELEASES_DATA_FILE, JSON.stringify(releasesData, null, 2) + '\n', 'utf8')
  }

  const { copiedSchemas, copiedSdkFiles } = syncPublicSchemasAndSdk(BOOMFLOW_ROOT)
  const docsData = syncDocs(BOOMFLOW_ROOT)
  fs.writeFileSync(DOCS_DATA_FILE, JSON.stringify(docsData, null, 2) + '\n', 'utf8')

  console.log(
    `[sync-site-content] Synced ${releasesData?.totalCount || 0} release(s) (latest ${releasesData?.latestTag || 'n/a'}), ${docsData.pages.length} doc page(s), ${copiedSchemas} JSON schema(s), and ${copiedSdkFiles} SDK reference file(s).`
  )
}

main()
