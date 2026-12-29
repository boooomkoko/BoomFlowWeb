#!/usr/bin/env node
/**
 * Syncs BoomFlow's `plugins-catalog/` into Next.js static export assets:
 *   1. `public/plugins/index.json`                -> served at https://flow.boooom.cn/plugins/index.json
 *   2. `public/plugins/packages/<id>/<ver>/*.bfpkg` -> served at https://flow.boooom.cn/plugins/packages/...
 *   3. `public/plugins/covers/<id>.svg` (or copied real cover/screenshots)
 *   4. `src/data/plugins-catalog.generated.json`  -> typed build-time SSG dataset for /plugins and /plugins/[id]
 */

import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const NEXT_ROOT = path.resolve(__dirname, '..')
const PUBLIC_PLUGINS_DIR = path.join(NEXT_ROOT, 'public', 'plugins')
const PUBLIC_COVERS_DIR = path.join(PUBLIC_PLUGINS_DIR, 'covers')
const GENERATED_DATA_PATH = path.join(NEXT_ROOT, 'src', 'data', 'plugins-catalog.generated.json')

const FEATURED_PLUGIN_IDS = new Set([
  'boomflow.bom-netlist-diff',
  'boomflow.trace-length-report',
  'boomflow.teardrop-assistant',
  'boomflow.altium-dark-theme',
])

function resolveCatalogDir() {
  const repoDir = process.env.BOOMFLOW_REPO_DIR?.trim()
  const candidates = [
    process.env.BOOMFLOW_PLUGINS_CATALOG_DIR?.trim(),
    repoDir ? path.resolve(repoDir, 'plugins-catalog') : '',
    path.resolve(NEXT_ROOT, '..', '..', 'BoomFlow', 'plugins-catalog'),
    path.resolve(NEXT_ROOT, '..', 'plugins-catalog'),
  ].filter(Boolean)

  for (const cand of candidates) {
    const idx = path.join(cand, 'index.json')
    if (fs.existsSync(idx) && fs.statSync(idx).isFile()) {
      return cand
    }
  }
  return null
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true })
}

function copyDirRecursive(src, dst) {
  if (!fs.existsSync(src)) return
  const stat = fs.statSync(src)
  if (stat.isDirectory()) {
    ensureDir(dst)
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
      copyDirRecursive(path.join(src, entry.name), path.join(dst, entry.name))
    }
    return
  }
  ensureDir(path.dirname(dst))
  fs.copyFileSync(src, dst)
}

function escXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function sha256File(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex')
}

const SANS = "-apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei UI','Segoe UI',sans-serif"
const MONO = "ui-monospace,SFMono-Regular,'JetBrains Mono',Menlo,Consolas,monospace"

function wrapAppWindow({ title, subtitle, dark = false, body }) {
  const outerBg = dark ? '#141416' : '#f4f4f5'
  const winBg = dark ? '#18181b' : '#ffffff'
  const winBorder = dark ? '#27272a' : '#e4e4e7'
  const headerBg = dark ? '#1c1c20' : '#fafafa'
  const fg = dark ? '#fafafa' : '#18181b'
  const muted = dark ? '#a1a1aa' : '#71717a'
  const dot = dark ? '#3f3f46' : '#d4d4d8'

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400" role="img" aria-label="${escXml(title)}">
  <defs>
    <filter id="winShadow" x="-8%" y="-8%" width="116%" height="120%">
      <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#09090b" flood-opacity="${dark ? '0.45' : '0.08'}"/>
    </filter>
    <clipPath id="winClip">
      <rect x="32" y="26" width="576" height="348" rx="12"/>
    </clipPath>
  </defs>
  <rect width="640" height="400" fill="${outerBg}"/>
  <g filter="url(#winShadow)">
    <rect x="32" y="26" width="576" height="348" rx="12" fill="${winBg}" stroke="${winBorder}" stroke-width="1"/>
  </g>
  <g clip-path="url(#winClip)">
    <rect x="32" y="26" width="576" height="40" fill="${headerBg}"/>
    <line x1="32" y1="66" x2="608" y2="66" stroke="${winBorder}" stroke-width="1"/>
    <circle cx="52" cy="46" r="4.5" fill="${dot}"/>
    <circle cx="66" cy="46" r="4.5" fill="${dot}"/>
    <circle cx="80" cy="46" r="4.5" fill="${dot}"/>
    <text x="98" y="50" fill="${fg}" font-family="${SANS}" font-size="12.5" font-weight="600">${escXml(title)}</text>
    ${subtitle ? `<text x="590" y="50" fill="${muted}" font-family="${MONO}" font-size="11" text-anchor="end">${escXml(subtitle)}</text>` : ''}
    ${body}
  </g>
</svg>
`
}

function generateCoverSvg(entry) {
  switch (entry.id) {
    case 'boomflow.altium-dark-theme':
      return wrapAppWindow({
        title: 'Allegro 图层配色预设',
        subtitle: 'Altium Classic Dark',
        dark: true,
        body: `
          <!-- Left Layer Palette List -->
          <rect x="32" y="66" width="212" height="308" fill="#18181b"/>
          <line x1="244" y1="66" x2="244" y2="374" stroke="#27272a" stroke-width="1"/>
          <text x="48" y="92" fill="#71717a" font-family="${MONO}" font-size="10.5" font-weight="600">LAYERS</text>
          <g font-family="${MONO}" font-size="11.5">
            <rect x="44" y="104" width="188" height="32" rx="6" fill="#27272a"/>
            <rect x="54" y="114" width="12" height="12" rx="3" fill="#dc2626"/>
            <text x="74" y="124" fill="#fafafa">ETCH / TOP</text>
            <text x="222" y="124" fill="#a1a1aa" font-size="10" text-anchor="end">#DC2626</text>

            <rect x="54" y="148" width="12" height="12" rx="3" fill="#2563eb"/>
            <text x="74" y="158" fill="#d4d4d8">ETCH / BOTTOM</text>
            <text x="222" y="158" fill="#71717a" font-size="10" text-anchor="end">#2563EB</text>

            <rect x="54" y="182" width="12" height="12" rx="3" fill="#eab308"/>
            <text x="74" y="192" fill="#d4d4d8">SILKSCREEN_TOP</text>
            <text x="222" y="192" fill="#71717a" font-size="10" text-anchor="end">#EAB308</text>

            <rect x="54" y="216" width="12" height="12" rx="3" fill="#d946ef"/>
            <text x="74" y="226" fill="#d4d4d8">BOARD_OUTLINE</text>
            <text x="222" y="226" fill="#71717a" font-size="10" text-anchor="end">#D946EF</text>

            <rect x="54" y="250" width="12" height="12" rx="3" fill="#16a34a"/>
            <text x="74" y="260" fill="#d4d4d8">GND_INNER_2</text>
            <text x="222" y="260" fill="#71717a" font-size="10" text-anchor="end">#16A34A</text>

            <rect x="54" y="284" width="12" height="12" rx="3" fill="#a1a1aa"/>
            <text x="74" y="294" fill="#d4d4d8">VIA / DRILL</text>
            <text x="222" y="294" fill="#71717a" font-size="10" text-anchor="end">#A1A1AA</text>
          </g>
          <rect x="48" y="328" width="180" height="28" rx="6" fill="#fafafa"/>
          <text x="138" y="346" fill="#18181b" font-family="${SANS}" font-size="11.5" font-weight="600" text-anchor="middle">预览差异并应用</text>

          <!-- Right Clean PCB Viewport -->
          <rect x="244" y="66" width="364" height="308" fill="#09090b"/>
          <rect x="266" y="88" width="320" height="264" rx="4" fill="none" stroke="#d946ef" stroke-width="1.5"/>
          <g stroke-linecap="round" stroke-linejoin="round" fill="none">
            <path d="M286 130 H370 L402 162 H560" stroke="#dc2626" stroke-width="5"/>
            <path d="M286 154 H356 L388 186 H560" stroke="#dc2626" stroke-width="4"/>
            <path d="M286 248 H418 L450 216 H560" stroke="#2563eb" stroke-width="5"/>
            <path d="M286 272 H436 L468 240 H560" stroke="#2563eb" stroke-width="4"/>
            <path d="M326 296 H520" stroke="#16a34a" stroke-width="2.5" opacity="0.7"/>
          </g>
          <rect x="304" y="114" width="44" height="56" rx="2" fill="none" stroke="#eab308" stroke-width="1.5"/>
          <text x="326" y="106" fill="#eab308" font-family="${MONO}" font-size="10.5" text-anchor="middle">U1</text>
          <rect x="478" y="146" width="58" height="34" rx="2" fill="none" stroke="#eab308" stroke-width="1.5"/>
          <text x="507" y="138" fill="#eab308" font-family="${MONO}" font-size="10.5" text-anchor="middle">R12</text>
          <circle cx="402" cy="162" r="8" fill="#09090b" stroke="#e4e4e7" stroke-width="3"/>
          <circle cx="450" cy="216" r="8" fill="#09090b" stroke="#e4e4e7" stroke-width="3"/>
          <circle cx="388" cy="186" r="6" fill="#09090b" stroke="#a1a1aa" stroke-width="2.5"/>
        `,
      })

    case 'boomflow.bom-netlist-diff':
      return wrapAppWindow({
        title: '原理图 BOM 与 Allegro 网表差异',
        subtitle: 'Dual IR Snapshot',
        body: `
          <!-- Snapshot Binding Strip -->
          <rect x="52" y="84" width="258" height="46" rx="8" fill="#fafafa" stroke="#e4e4e7"/>
          <text x="66" y="102" fill="#71717a" font-family="${SANS}" font-size="10.5">OrCAD Capture 原理图快照</text>
          <text x="66" y="120" fill="#18181b" font-family="${MONO}" font-size="11.5" font-weight="600">main_board.dsn · 184 parts</text>

          <rect x="330" y="84" width="258" height="46" rx="8" fill="#fafafa" stroke="#e4e4e7"/>
          <text x="344" y="102" fill="#71717a" font-family="${SANS}" font-size="10.5">Allegro PCB 板卡快照</text>
          <text x="344" y="120" fill="#18181b" font-family="${MONO}" font-size="11.5" font-weight="600">main_board.brd · 183 comps</text>

          <!-- Diff Table -->
          <rect x="52" y="146" width="536" height="206" rx="8" fill="#ffffff" stroke="#e4e4e7"/>
          <rect x="52" y="146" width="536" height="32" rx="8" fill="#f4f4f5"/>
          <line x1="52" y1="178" x2="588" y2="178" stroke="#e4e4e7"/>
          <g font-family="${SANS}" font-size="11" font-weight="600" fill="#71717a">
            <text x="68" y="166">位号</text>
            <text x="142" y="166">原理图 BOM</text>
            <text x="304" y="166">Allegro PCB</text>
            <text x="488" y="166">状态</text>
          </g>

          <!-- Row 1: Matched -->
          <line x1="52" y1="218" x2="588" y2="218" stroke="#f4f4f5"/>
          <text x="68" y="203" fill="#18181b" font-family="${MONO}" font-size="12" font-weight="600">U1</text>
          <text x="142" y="203" fill="#52525b" font-family="${MONO}" font-size="11.5">STM32H743 · LQFP100</text>
          <text x="304" y="203" fill="#52525b" font-family="${MONO}" font-size="11.5">STM32H743 · LQFP100</text>
          <rect x="486" y="188" width="66" height="22" rx="11" fill="#f4f4f5"/>
          <text x="519" y="203" fill="#52525b" font-family="${SANS}" font-size="10.5" text-anchor="middle">一致</text>

          <!-- Row 2: Value mismatch -->
          <rect x="53" y="219" width="534" height="42" fill="#fef2f2"/>
          <line x1="52" y1="261" x2="588" y2="261" stroke="#fee2e2"/>
          <text x="68" y="244" fill="#991b1b" font-family="${MONO}" font-size="12" font-weight="600">R12</text>
          <text x="142" y="244" fill="#991b1b" font-family="${MONO}" font-size="11.5">10k 1% · R0402</text>
          <text x="304" y="244" fill="#991b1b" font-family="${MONO}" font-size="11.5">4.7k 1% · R0402</text>
          <rect x="486" y="229" width="76" height="22" rx="11" fill="#fee2e2"/>
          <text x="524" y="244" fill="#b91c1c" font-family="${SANS}" font-size="10.5" font-weight="600" text-anchor="middle">参数不符</text>

          <!-- Row 3: Footprint mismatch -->
          <rect x="53" y="262" width="534" height="42" fill="#fffbeb"/>
          <line x1="52" y1="304" x2="588" y2="304" stroke="#fef3c7"/>
          <text x="68" y="287" fill="#92400e" font-family="${MONO}" font-size="12" font-weight="600">C24</text>
          <text x="142" y="287" fill="#92400e" font-family="${MONO}" font-size="11.5">100nF · C0402</text>
          <text x="304" y="287" fill="#92400e" font-family="${MONO}" font-size="11.5">100nF · C0603</text>
          <rect x="486" y="272" width="76" height="22" rx="11" fill="#fef3c7"/>
          <text x="524" y="287" fill="#b45309" font-family="${SANS}" font-size="10.5" font-weight="600" text-anchor="middle">封装不符</text>

          <!-- Row 4: Missing -->
          <text x="68" y="332" fill="#18181b" font-family="${MONO}" font-size="12" font-weight="600">J4</text>
          <text x="142" y="332" fill="#52525b" font-family="${MONO}" font-size="11.5">USB-C-16P</text>
          <text x="304" y="332" fill="#a1a1aa" font-family="${MONO}" font-size="11.5">— (PCB 中缺失)</text>
          <rect x="486" y="317" width="76" height="22" rx="11" fill="#18181b"/>
          <text x="524" y="332" fill="#fafafa" font-family="${SANS}" font-size="10.5" text-anchor="middle">高亮定位</text>
        `,
      })

    case 'boomflow.trace-length-report':
      return wrapAppWindow({
        title: '叠层与网络走线长度报告',
        subtitle: 'Planar + Via Z',
        body: `
          <!-- Summary KPI strip -->
          <rect x="52" y="84" width="168" height="52" rx="8" fill="#fafafa" stroke="#e4e4e7"/>
          <text x="66" y="103" fill="#71717a" font-family="${SANS}" font-size="10.5">已分析网络</text>
          <text x="66" y="125" fill="#18181b" font-family="${MONO}" font-size="17" font-weight="700">64 Nets</text>

          <rect x="236" y="84" width="168" height="52" rx="8" fill="#fafafa" stroke="#e4e4e7"/>
          <text x="250" y="103" fill="#71717a" font-family="${SANS}" font-size="10.5">最长平面走线</text>
          <text x="250" y="125" fill="#18181b" font-family="${MONO}" font-size="17" font-weight="700">68.42 mm</text>

          <rect x="420" y="84" width="168" height="52" rx="8" fill="#fafafa" stroke="#e4e4e7"/>
          <text x="434" y="103" fill="#71717a" font-family="${SANS}" font-size="10.5">叠层 Z 轴口径</text>
          <text x="434" y="125" fill="#18181b" font-family="${MONO}" font-size="17" font-weight="700">1.60 mm</text>

          <!-- Clean Horizontal Length Table -->
          <rect x="52" y="152" width="536" height="202" rx="8" fill="#ffffff" stroke="#e4e4e7"/>
          <g font-family="${MONO}" font-size="11.5">
            <text x="68" y="182" fill="#18181b" font-weight="600">DDR4_DQ0</text>
            <rect x="176" y="170" width="248" height="14" rx="4" fill="#18181b"/>
            <rect x="428" y="170" width="28" height="14" rx="4" fill="#a1a1aa"/>
            <text x="572" y="182" fill="#52525b" text-anchor="end">68.4 + 1.6 mm</text>

            <line x1="68" y1="202" x2="572" y2="202" stroke="#f4f4f5"/>
            <text x="68" y="226" fill="#18181b" font-weight="600">DDR4_DQ1</text>
            <rect x="176" y="214" width="242" height="14" rx="4" fill="#18181b"/>
            <rect x="422" y="214" width="28" height="14" rx="4" fill="#a1a1aa"/>
            <text x="572" y="226" fill="#52525b" text-anchor="end">67.9 + 1.6 mm</text>

            <line x1="68" y1="246" x2="572" y2="246" stroke="#f4f4f5"/>
            <text x="68" y="270" fill="#18181b" font-weight="600">PCIE_TX0_P</text>
            <rect x="176" y="258" width="210" height="14" rx="4" fill="#3f3f46"/>
            <rect x="390" y="258" width="18" height="14" rx="4" fill="#a1a1aa"/>
            <text x="572" y="270" fill="#52525b" text-anchor="end">54.2 + 0.8 mm</text>

            <line x1="68" y1="290" x2="572" y2="290" stroke="#f4f4f5"/>
            <text x="68" y="314" fill="#18181b" font-weight="600">USB3_RX_N</text>
            <rect x="176" y="302" width="168" height="14" rx="4" fill="#52525b"/>
            <rect x="348" y="302" width="18" height="14" rx="4" fill="#a1a1aa"/>
            <text x="572" y="314" fill="#52525b" text-anchor="end">42.1 + 0.8 mm</text>

            <rect x="68" y="334" width="10" height="10" rx="2" fill="#18181b"/>
            <text x="84" y="343" fill="#71717a" font-family="${SANS}" font-size="10.5">平面走线（直线 + 圆弧）</text>
            <rect x="228" y="334" width="10" height="10" rx="2" fill="#a1a1aa"/>
            <text x="244" y="343" fill="#71717a" font-family="${SANS}" font-size="10.5">过孔垂直 Z 轴（单独列示）</text>
          </g>
        `,
      })

    case 'boomflow.teardrop-assistant':
      return wrapAppWindow({
        title: '泪滴一键助手',
        subtitle: 'Preview · Add · Remove',
        body: `
          <!-- Left Form Controls -->
          <rect x="32" y="66" width="234" height="308" fill="#fafafa"/>
          <line x1="266" y1="66" x2="266" y2="374" stroke="#e4e4e7"/>
          <text x="50" y="96" fill="#71717a" font-family="${SANS}" font-size="11" font-weight="600">操作模式</text>
          <rect x="50" y="106" width="198" height="30" rx="7" fill="#f4f4f5" stroke="#e4e4e7"/>
          <rect x="53" y="109" width="64" height="24" rx="5" fill="#ffffff" stroke="#e4e4e7"/>
          <text x="85" y="125" fill="#18181b" font-family="${SANS}" font-size="11" font-weight="600" text-anchor="middle">预览</text>
          <text x="149" y="125" fill="#71717a" font-family="${SANS}" font-size="11" text-anchor="middle">添加</text>
          <text x="212" y="125" fill="#71717a" font-family="${SANS}" font-size="11" text-anchor="middle">移除</text>

          <text x="50" y="162" fill="#71717a" font-family="${SANS}" font-size="11" font-weight="600">目标对象</text>
          <rect x="50" y="172" width="198" height="30" rx="6" fill="#ffffff" stroke="#e4e4e7"/>
          <text x="62" y="191" fill="#18181b" font-family="${SANS}" font-size="11.5">全部过孔 + SMD 焊盘</text>

          <text x="50" y="226" fill="#71717a" font-family="${SANS}" font-size="11" font-weight="600">写前扫描统计</text>
          <rect x="50" y="236" width="198" height="68" rx="7" fill="#ffffff" stroke="#e4e4e7"/>
          <text x="62" y="257" fill="#52525b" font-family="${SANS}" font-size="11">可添加泪滴节点</text>
          <text x="236" y="257" fill="#18181b" font-family="${MONO}" font-size="12" font-weight="700" text-anchor="end">128</text>
          <line x1="62" y1="270" x2="236" y2="270" stroke="#f4f4f5"/>
          <text x="62" y="290" fill="#52525b" font-family="${SANS}" font-size="11">恢复策略</text>
          <text x="236" y="290" fill="#18181b" font-family="${MONO}" font-size="11" text-anchor="end">Ctrl+Z</text>

          <rect x="50" y="324" width="198" height="32" rx="7" fill="#18181b"/>
          <text x="149" y="344" fill="#fafafa" font-family="${SANS}" font-size="12" font-weight="600" text-anchor="middle">执行并记录快照</text>

          <!-- Right Clean Technical CAD Diagram -->
          <rect x="266" y="66" width="342" height="308" fill="#ffffff"/>
          <g stroke="#f4f4f5" stroke-width="1">
            <line x1="266" y1="126" x2="608" y2="126"/>
            <line x1="266" y1="186" x2="608" y2="186"/>
            <line x1="266" y1="246" x2="608" y2="246"/>
            <line x1="266" y1="306" x2="608" y2="306"/>
            <line x1="334" y1="66" x2="334" y2="374"/>
            <line x1="402" y1="66" x2="402" y2="374"/>
            <line x1="470" y1="66" x2="470" y2="374"/>
            <line x1="538" y1="66" x2="538" y2="374"/>
          </g>
          <!-- Trace + Tapered Teardrop Fillet + Via Pad (clean dark copper technical drawing) -->
          <path d="M298 216 H420" stroke="#18181b" stroke-width="14" stroke-linecap="round"/>
          <path d="M388 209 C426 205 452 184 482 180 L482 252 C452 248 426 227 388 223 Z" fill="#18181b" opacity="0.16" stroke="#18181b" stroke-width="1.5" stroke-dasharray="4 3"/>
          <circle cx="496" cy="216" r="40" fill="#18181b"/>
          <circle cx="496" cy="216" r="18" fill="#ffffff" stroke="#71717a" stroke-width="2"/>
          <path d="M496 256 V324" stroke="#71717a" stroke-width="8" stroke-linecap="round"/>
          <!-- Dimension Callout -->
          <line x1="388" y1="154" x2="496" y2="154" stroke="#71717a" stroke-width="1"/>
          <line x1="388" y1="148" x2="388" y2="160" stroke="#71717a" stroke-width="1"/>
          <line x1="496" y1="148" x2="496" y2="160" stroke="#71717a" stroke-width="1"/>
          <text x="442" y="146" fill="#52525b" font-family="${MONO}" font-size="10.5" text-anchor="middle">Tapered Fillet · 100%</text>
        `,
      })

    case 'boomflow.ad-shortcuts-pack':
      return wrapAppWindow({
        title: 'ENV 快捷键预设',
        subtitle: 'Altium → Allegro',
        body: `
          <text x="52" y="96" fill="#71717a" font-family="${SANS}" font-size="11.5">受限会话键位映射 · 仅绑定宿主审核命令 ID</text>
          <g font-family="${MONO}">
            <rect x="52" y="114" width="260" height="52" rx="8" fill="#fafafa" stroke="#e4e4e7"/>
            <rect x="66" y="126" width="38" height="28" rx="6" fill="#ffffff" stroke="#d4d4d8"/>
            <text x="85" y="145" fill="#18181b" font-size="13" font-weight="700" text-anchor="middle">G</text>
            <text x="118" y="137" fill="#18181b" font-family="${SANS}" font-size="12" font-weight="600">切换格点间距</text>
            <text x="118" y="154" fill="#71717a" font-size="10.5">cmd.grid.cycle</text>

            <rect x="328" y="114" width="260" height="52" rx="8" fill="#fafafa" stroke="#e4e4e7"/>
            <rect x="342" y="126" width="38" height="28" rx="6" fill="#ffffff" stroke="#d4d4d8"/>
            <text x="361" y="145" fill="#18181b" font-size="13" font-weight="700" text-anchor="middle">P</text>
            <text x="394" y="137" fill="#18181b" font-family="${SANS}" font-size="12" font-weight="600">开始交互走线</text>
            <text x="394" y="154" fill="#71717a" font-size="10.5">cmd.route.connect</text>

            <rect x="52" y="180" width="260" height="52" rx="8" fill="#fafafa" stroke="#e4e4e7"/>
            <rect x="66" y="192" width="66" height="28" rx="6" fill="#ffffff" stroke="#d4d4d8"/>
            <text x="99" y="211" fill="#18181b" font-size="11.5" font-weight="700" text-anchor="middle">Shift+S</text>
            <text x="146" y="203" fill="#18181b" font-family="${SANS}" font-size="12" font-weight="600">单层显示切换</text>
            <text x="146" y="220" fill="#71717a" font-size="10.5">cmd.view.singleLayer</text>

            <rect x="328" y="180" width="260" height="52" rx="8" fill="#fafafa" stroke="#e4e4e7"/>
            <rect x="342" y="192" width="66" height="28" rx="6" fill="#ffffff" stroke="#d4d4d8"/>
            <text x="375" y="211" fill="#18181b" font-size="11.5" font-weight="700" text-anchor="middle">Ctrl+M</text>
            <text x="422" y="203" fill="#18181b" font-family="${SANS}" font-size="12" font-weight="600">测距工具</text>
            <text x="422" y="220" fill="#71717a" font-size="10.5">cmd.measure.dist</text>

            <rect x="52" y="246" width="260" height="52" rx="8" fill="#fafafa" stroke="#e4e4e7"/>
            <rect x="66" y="258" width="46" height="28" rx="6" fill="#ffffff" stroke="#d4d4d8"/>
            <text x="89" y="277" fill="#18181b" font-size="12" font-weight="700" text-anchor="middle">F5</text>
            <text x="126" y="269" fill="#18181b" font-family="${SANS}" font-size="12" font-weight="600">刷新动态铜皮</text>
            <text x="126" y="286" fill="#71717a" font-size="10.5">cmd.shape.update</text>

            <rect x="328" y="246" width="260" height="52" rx="8" fill="#fafafa" stroke="#e4e4e7"/>
            <rect x="342" y="258" width="46" height="28" rx="6" fill="#ffffff" stroke="#d4d4d8"/>
            <text x="365" y="277" fill="#18181b" font-size="12" font-weight="700" text-anchor="middle">Space</text>
            <text x="402" y="269" fill="#18181b" font-family="${SANS}" font-size="12" font-weight="600">旋转器件 90°</text>
            <text x="402" y="286" fill="#71717a" font-size="10.5">cmd.place.rotate90</text>
          </g>
          <rect x="52" y="316" width="536" height="36" rx="8" fill="#f4f4f5"/>
          <text x="68" y="338" fill="#52525b" font-family="${SANS}" font-size="11.5">写入 pcbenv/env 前自动备份并检测冲突键位</text>
          <rect x="492" y="322" width="84" height="24" rx="6" fill="#18181b"/>
          <text x="534" y="338" fill="#fafafa" font-family="${SANS}" font-size="11" font-weight="600" text-anchor="middle">应用预设</text>
        `,
      })

    case 'boomflow.jlc-hdi-fab-preset':
      return wrapAppWindow({
        title: 'Gerber 一键导出预设',
        subtitle: 'JLCPCB 6–10L HDI',
        body: `
          <!-- Left Cross-Section Diagram -->
          <rect x="52" y="88" width="232" height="262" rx="8" fill="#fafafa" stroke="#e4e4e7"/>
          <text x="68" y="112" fill="#71717a" font-family="${MONO}" font-size="10.5" font-weight="600">HDI STACKUP · VIPPO</text>
          <rect x="68" y="128" width="200" height="18" rx="3" fill="#18181b"/>
          <rect x="68" y="152" width="200" height="14" rx="2" fill="#e4e4e7"/>
          <rect x="68" y="172" width="200" height="16" rx="3" fill="#52525b"/>
          <rect x="68" y="194" width="200" height="26" rx="2" fill="#e4e4e7"/>
          <rect x="68" y="226" width="200" height="16" rx="3" fill="#52525b"/>
          <rect x="68" y="248" width="200" height="14" rx="2" fill="#e4e4e7"/>
          <rect x="68" y="268" width="200" height="18" rx="3" fill="#18181b"/>
          <!-- Via drills -->
          <rect x="116" y="128" width="14" height="158" fill="#ffffff" stroke="#18181b" stroke-width="1.5"/>
          <rect x="182" y="128" width="12" height="60" fill="#f4f4f5" stroke="#18181b" stroke-width="1.5"/>
          <text x="68" y="314" fill="#52525b" font-family="${SANS}" font-size="11">盘中孔树脂塞孔 + 电镀盖帽</text>
          <text x="68" y="334" fill="#71717a" font-family="${MONO}" font-size="10.5">RS-274X · 2:5 / 4:4 Auto</text>

          <!-- Right Parameters List -->
          <rect x="300" y="88" width="288" height="262" rx="8" fill="#ffffff" stroke="#e4e4e7"/>
          <g font-size="12">
            <text x="318" y="120" fill="#71717a" font-family="${SANS}">表面处理</text>
            <text x="570" y="120" fill="#18181b" font-family="${MONO}" font-weight="600" text-anchor="end">ENIG 沉金</text>
            <line x1="318" y1="136" x2="570" y2="136" stroke="#f4f4f5"/>

            <text x="318" y="164" fill="#71717a" font-family="${SANS}">验收标准</text>
            <text x="570" y="164" fill="#18181b" font-family="${MONO}" font-weight="600" text-anchor="end">IPC-6012 Class 2</text>
            <line x1="318" y1="180" x2="570" y2="180" stroke="#f4f4f5"/>

            <text x="318" y="208" fill="#71717a" font-family="${SANS}">Gerber 精度</text>
            <text x="570" y="208" fill="#18181b" font-family="${MONO}" font-weight="600" text-anchor="end">Adaptive 2:5 / 4:4</text>
            <line x1="318" y1="224" x2="570" y2="224" stroke="#f4f4f5"/>

            <text x="318" y="252" fill="#71717a" font-family="${SANS}">钻孔文件</text>
            <text x="570" y="252" fill="#18181b" font-family="${MONO}" font-weight="600" text-anchor="end">Excellon + NC Route</text>
            <line x1="318" y1="268" x2="570" y2="268" stroke="#f4f4f5"/>

            <text x="318" y="296" fill="#71717a" font-family="${SANS}">槽位安全边界</text>
            <text x="570" y="296" fill="#18181b" font-family="${MONO}" font-weight="600" text-anchor="end">纯 JSON 预设</text>
          </g>
          <rect x="318" y="314" width="252" height="24" rx="5" fill="#f4f4f5"/>
          <text x="444" y="330" fill="#52525b" font-family="${SANS}" font-size="10.5" text-anchor="middle">注入「Gerber 导出工作台」板厂下拉框</text>
        `,
      })

    case 'boomflow.ipc-class3-qa-profile':
      return wrapAppWindow({
        title: 'Design QA 体检阈值预设',
        subtitle: 'IPC-6012 Class 3',
        body: `
          <rect x="52" y="88" width="536" height="262" rx="8" fill="#ffffff" stroke="#e4e4e7"/>
          <rect x="52" y="88" width="536" height="34" rx="8" fill="#fafafa"/>
          <line x1="52" y1="122" x2="588" y2="122" stroke="#e4e4e7"/>
          <g font-family="${SANS}" font-size="11" font-weight="600" fill="#71717a">
            <text x="68" y="109">检查规则</text>
            <text x="312" y="109">Class 3 阈值</text>
            <text x="476" y="109">级别</text>
          </g>
          <g font-size="12">
            <text x="68" y="152" fill="#18181b" font-family="${SANS}">最小线宽 / 线距（Min Trace &amp; Space）</text>
            <text x="312" y="152" fill="#18181b" font-family="${MONO}" font-weight="600">4.0 mil</text>
            <rect x="474" y="137" width="56" height="22" rx="11" fill="#18181b"/>
            <text x="502" y="152" fill="#fafafa" font-family="${SANS}" font-size="10.5" text-anchor="middle">强制</text>
            <line x1="68" y1="170" x2="572" y2="170" stroke="#f4f4f5"/>

            <text x="68" y="198" fill="#18181b" font-family="${SANS}">过孔最小孔环（Annular Ring）</text>
            <text x="312" y="198" fill="#18181b" font-family="${MONO}" font-weight="600">2.0 mil</text>
            <rect x="474" y="183" width="56" height="22" rx="11" fill="#18181b"/>
            <text x="502" y="198" fill="#fafafa" font-family="${SANS}" font-size="10.5" text-anchor="middle">强制</text>
            <line x1="68" y1="216" x2="572" y2="216" stroke="#f4f4f5"/>

            <text x="68" y="244" fill="#18181b" font-family="${SANS}">最小阻焊桥（Solder Mask Bridge）</text>
            <text x="312" y="244" fill="#18181b" font-family="${MONO}" font-weight="600">3.5 mil</text>
            <rect x="474" y="229" width="56" height="22" rx="11" fill="#f4f4f5"/>
            <text x="502" y="244" fill="#52525b" font-family="${SANS}" font-size="10.5" text-anchor="middle">告警</text>
            <line x1="68" y1="262" x2="572" y2="262" stroke="#f4f4f5"/>

            <text x="68" y="290" fill="#18181b" font-family="${SANS}">丝印至焊盘安全间距（Silk-to-Pad）</text>
            <text x="312" y="290" fill="#18181b" font-family="${MONO}" font-weight="600">5.0 mil</text>
            <rect x="474" y="275" width="56" height="22" rx="11" fill="#f4f4f5"/>
            <text x="502" y="290" fill="#52525b" font-family="${SANS}" font-size="10.5" text-anchor="middle">告警</text>
            <line x1="68" y1="308" x2="572" y2="308" stroke="#f4f4f5"/>

            <text x="68" y="335" fill="#71717a" font-family="${SANS}" font-size="11">零脚本纯数值配置 · 航空 / 工控 / 车规高可靠模板</text>
          </g>
        `,
      })

    case 'boomflow.lcsc-smt-bom-template':
      return wrapAppWindow({
        title: '立创 / 嘉立创 SMT BOM 映射模板',
        subtitle: 'Zero-Formula XLSX',
        body: `
          <rect x="52" y="88" width="536" height="262" rx="8" fill="#ffffff" stroke="#e4e4e7"/>
          <rect x="52" y="88" width="536" height="34" rx="8" fill="#fafafa"/>
          <line x1="52" y1="122" x2="588" y2="122" stroke="#e4e4e7"/>
          <g font-family="${MONO}" font-size="11" font-weight="600" fill="#52525b">
            <text x="66" y="109">Comment</text>
            <text x="176" y="109">Designator</text>
            <text x="312" y="109">Footprint</text>
            <text x="424" y="109">LCSC Part #</text>
            <text x="540" y="109">Qty</text>
          </g>
          <g font-family="${MONO}" font-size="11.5" fill="#18181b">
            <text x="66" y="152">10k 1%</text>
            <text x="176" y="152" fill="#52525b">R1, R2, R8</text>
            <text x="312" y="152" fill="#52525b">R0402</text>
            <text x="424" y="152" font-weight="600">C25744</text>
            <text x="544" y="152">3</text>
            <line x1="52" y1="168" x2="588" y2="168" stroke="#f4f4f5"/>

            <text x="66" y="196">100nF 50V</text>
            <text x="176" y="196" fill="#52525b">C1, C4, C9</text>
            <text x="312" y="196" fill="#52525b">C0402</text>
            <text x="424" y="196" font-weight="600">C1525</text>
            <text x="544" y="196">12</text>
            <line x1="52" y1="212" x2="588" y2="212" stroke="#f4f4f5"/>

            <text x="66" y="240">10uF 25V</text>
            <text x="176" y="240" fill="#52525b">C14, C15</text>
            <text x="312" y="240" fill="#52525b">C0805</text>
            <text x="424" y="240" font-weight="600">C19702</text>
            <text x="544" y="240">2</text>
            <line x1="52" y1="256" x2="588" y2="256" stroke="#f4f4f5"/>

            <text x="66" y="284">STM32H743</text>
            <text x="176" y="284" fill="#52525b">U1</text>
            <text x="312" y="284" fill="#52525b">LQFP-100</text>
            <text x="424" y="284" font-weight="600">C112169</text>
            <text x="544" y="284">1</text>
          </g>
          <rect x="66" y="310" width="508" height="26" rx="6" fill="#f4f4f5"/>
          <text x="80" y="327" fill="#52525b" font-family="${SANS}" font-size="11">纯文本列映射 · 自动过滤公式注入 · 直传嘉立创 SMT 贴片</text>
        `,
      })

    case 'boomflow.diffpair-auto-detect':
      return wrapAppWindow({
        title: '差分对自动识别与创建',
        subtitle: 'createDiffPair.v1',
        body: `
          <rect x="52" y="88" width="536" height="128" rx="8" fill="#fafafa" stroke="#e4e4e7"/>
          <g fill="none" stroke-linecap="round">
            <path d="M76 132 H196 L224 156 H352 L380 132 H560" stroke="#18181b" stroke-width="3.5"/>
            <path d="M76 146 H190 L218 170 H358 L386 146 H560" stroke="#71717a" stroke-width="3.5"/>
          </g>
          <rect x="76" y="100" width="110" height="22" rx="6" fill="#ffffff" stroke="#e4e4e7"/>
          <text x="131" y="115" fill="#18181b" font-family="${MONO}" font-size="10.5" text-anchor="middle">_P / _N · _DP / _DN</text>
          <text x="560" y="198" fill="#71717a" font-family="${MONO}" font-size="10.5" text-anchor="end">Plan → Preview → Apply</text>

          <rect x="52" y="230" width="536" height="122" rx="8" fill="#ffffff" stroke="#e4e4e7"/>
          <g font-family="${MONO}" font-size="11.5">
            <text x="68" y="260" fill="#18181b" font-weight="600">DP_ETH_TX0</text>
            <text x="208" y="260" fill="#52525b">ETH_TX0_P  ↔  ETH_TX0_N</text>
            <rect x="492" y="245" width="78" height="22" rx="11" fill="#18181b"/>
            <text x="531" y="260" fill="#fafafa" font-family="${SANS}" font-size="10.5" text-anchor="middle">待创建</text>

            <line x1="68" y1="278" x2="570" y2="278" stroke="#f4f4f5"/>
            <text x="68" y="302" fill="#18181b" font-weight="600">DP_USB3_RX</text>
            <text x="208" y="302" fill="#52525b">USB3_RX_DP ↔  USB3_RX_DN</text>
            <rect x="492" y="287" width="78" height="22" rx="11" fill="#18181b"/>
            <text x="531" y="302" fill="#fafafa" font-family="${SANS}" font-size="10.5" text-anchor="middle">待创建</text>

            <line x1="68" y1="320" x2="570" y2="320" stroke="#f4f4f5"/>
            <text x="68" y="340" fill="#71717a">DP_HDMI_CLK</text>
            <text x="208" y="340" fill="#a1a1aa">HDMI_CLK+  ↔  HDMI_CLK-</text>
            <text x="531" y="340" fill="#a1a1aa" font-family="${SANS}" font-size="10.5" text-anchor="middle">已存在·跳过</text>
          </g>
        `,
      })

    case 'boomflow.refdes-align':
      return wrapAppWindow({
        title: '位号智能对齐',
        subtitle: 'moveRefdes.v1',
        body: `
          <rect x="52" y="88" width="536" height="262" rx="8" fill="#ffffff" stroke="#e4e4e7"/>
          <line x1="320" y1="104" x2="320" y2="336" stroke="#a1a1aa" stroke-width="1" stroke-dasharray="4 4"/>
          <g font-family="${MONO}" font-size="12" text-anchor="middle">
            <rect x="136" y="122" width="112" height="44" rx="6" fill="#fafafa" stroke="#e4e4e7" stroke-dasharray="3 3"/>
            <text x="192" y="148" fill="#a1a1aa">R101 (Before)</text>
            <path d="M258 144 H288" stroke="#71717a" stroke-width="1.5"/>
            <rect x="296" y="122" width="140" height="44" rx="6" fill="#f4f4f5" stroke="#18181b" stroke-width="1.5"/>
            <text x="366" y="148" fill="#18181b" font-weight="700">R101</text>

            <rect x="116" y="186" width="112" height="44" rx="6" fill="#fafafa" stroke="#e4e4e7" stroke-dasharray="3 3"/>
            <text x="172" y="212" fill="#a1a1aa">C204 (Before)</text>
            <path d="M238 208 H288" stroke="#71717a" stroke-width="1.5"/>
            <rect x="296" y="186" width="140" height="44" rx="6" fill="#f4f4f5" stroke="#18181b" stroke-width="1.5"/>
            <text x="366" y="212" fill="#18181b" font-weight="700">C204</text>

            <rect x="148" y="250" width="112" height="44" rx="6" fill="#fafafa" stroke="#e4e4e7" stroke-dasharray="3 3"/>
            <text x="204" y="276" fill="#a1a1aa">U301 (Before)</text>
            <path d="M270 272 H288" stroke="#71717a" stroke-width="1.5"/>
            <rect x="296" y="250" width="140" height="44" rx="6" fill="#f4f4f5" stroke="#18181b" stroke-width="1.5"/>
            <text x="366" y="276" fill="#18181b" font-weight="700">U301</text>
          </g>
          <text x="568" y="334" fill="#71717a" font-family="${SANS}" font-size="11" text-anchor="end">跳过已锁定器件 · 精确前置坐标校验</text>
        `,
      })

    case 'boomflow.quick-net-inspector':
      return wrapAppWindow({
        title: '网络快速检视器',
        subtitle: 'Read-Only SKILL',
        body: `
          <rect x="52" y="88" width="536" height="32" rx="7" fill="#fafafa" stroke="#e4e4e7"/>
          <text x="68" y="108" fill="#71717a" font-family="${SANS}" font-size="11.5">搜索网络名（如 GND / VCC / DDR）...</text>
          <rect x="488" y="93" width="90" height="22" rx="5" fill="#18181b"/>
          <text x="533" y="108" fill="#fafafa" font-family="${SANS}" font-size="10.5" text-anchor="middle">仅单脚网络</text>

          <rect x="52" y="134" width="536" height="218" rx="8" fill="#ffffff" stroke="#e4e4e7"/>
          <rect x="52" y="134" width="536" height="32" rx="8" fill="#f4f4f5"/>
          <line x1="52" y1="166" x2="588" y2="166" stroke="#e4e4e7"/>
          <g font-family="${SANS}" font-size="11" font-weight="600" fill="#71717a">
            <text x="68" y="154">网络名</text>
            <text x="274" y="154">引脚</text>
            <text x="352" y="154">过孔</text>
            <text x="430" y="154">走线段</text>
            <text x="518" y="154">状态</text>
          </g>
          <g font-family="${MONO}" font-size="11.5" fill="#18181b">
            <text x="68" y="196" font-weight="600">GND</text>
            <text x="274" y="196">412</text>
            <text x="352" y="196">286</text>
            <text x="430" y="196">184</text>
            <text x="518" y="196" fill="#71717a" font-family="${SANS}" font-size="11">正常</text>
            <line x1="52" y1="212" x2="588" y2="212" stroke="#f4f4f5"/>

            <text x="68" y="240" font-weight="600">VCC_3V3</text>
            <text x="274" y="240">96</text>
            <text x="352" y="240">48</text>
            <text x="430" y="240">112</text>
            <text x="518" y="240" fill="#71717a" font-family="${SANS}" font-size="11">正常</text>
            <line x1="52" y1="256" x2="588" y2="256" stroke="#f4f4f5"/>

            <rect x="53" y="257" width="534" height="44" fill="#fffbeb"/>
            <text x="68" y="283" fill="#92400e" font-weight="600">TP_BOOT0</text>
            <text x="274" y="283" fill="#92400e">1</text>
            <text x="352" y="283" fill="#92400e">0</text>
            <text x="430" y="283" fill="#92400e">0</text>
            <rect x="506" y="268" width="66" height="22" rx="11" fill="#fef3c7"/>
            <text x="539" y="283" fill="#b45309" font-family="${SANS}" font-size="10.5" font-weight="600" text-anchor="middle">孤立单脚</text>
            <line x1="52" y1="301" x2="588" y2="301" stroke="#f4f4f5"/>

            <text x="68" y="330" font-weight="600">SPI1_SCK</text>
            <text x="274" y="330">4</text>
            <text x="352" y="330">2</text>
            <text x="430" y="330">9</text>
            <text x="518" y="330" fill="#71717a" font-family="${SANS}" font-size="11">正常</text>
          </g>
        `,
      })

    case 'boomflow.capture-pdf-smart-export':
      return wrapAppWindow({
        title: '原理图 PDF 智能导出',
        subtitle: 'OrCAD Capture Tcl 8.4',
        body: `
          <!-- Left Bookmark Tree -->
          <rect x="52" y="88" width="196" height="262" rx="8" fill="#fafafa" stroke="#e4e4e7"/>
          <text x="68" y="114" fill="#71717a" font-family="${SANS}" font-size="11" font-weight="600">PDF 书签大纲</text>
          <g font-family="${MONO}" font-size="11.5" fill="#52525b">
            <rect x="62" y="126" width="176" height="28" rx="6" fill="#ffffff" stroke="#e4e4e7"/>
            <text x="74" y="144" fill="#18181b" font-weight="600">01_POWER_TREE</text>
            <text x="74" y="176">02_MCU_CORE</text>
            <text x="74" y="206">03_DDR4_MEM</text>
            <text x="74" y="236">04_PCIE_LANES</text>
            <text x="74" y="266">05_USB_C_PD</text>
            <text x="74" y="296">06_CONNECTORS</text>
          </g>
          <text x="68" y="336" fill="#a1a1aa" font-family="${SANS}" font-size="10.5">共 6 页 · 含器件属性索引</text>

          <!-- Right Schematic Sheet Preview -->
          <rect x="264" y="88" width="324" height="262" rx="8" fill="#ffffff" stroke="#e4e4e7"/>
          <rect x="282" y="106" width="288" height="202" fill="none" stroke="#d4d4d8" stroke-width="1"/>
          <rect x="314" y="142" width="76" height="58" rx="3" fill="#fafafa" stroke="#18181b" stroke-width="1.5"/>
          <text x="352" y="175" fill="#18181b" font-family="${MONO}" font-size="11" font-weight="600" text-anchor="middle">TPS54302</text>
          <path d="M390 160 H456 V196 H522" fill="none" stroke="#18181b" stroke-width="1.5"/>
          <path d="M390 182 H436 V242 H522" fill="none" stroke="#71717a" stroke-width="1.5"/>
          <rect x="476" y="182" width="46" height="26" rx="3" fill="#fafafa" stroke="#52525b" stroke-width="1.2"/>
          <text x="499" y="199" fill="#52525b" font-family="${MONO}" font-size="10" text-anchor="middle">L1 4.7uH</text>
          <text x="282" y="334" fill="#71717a" font-family="${MONO}" font-size="10.5">导出目录限定：$designDir/exports/</text>
        `,
      })

    case 'boomflow.erp-part-enricher':
      return wrapAppWindow({
        title: 'ERP 料号增强与质检',
        subtitle: 'HoverCard + QA Hook',
        body: `
          <!-- Simulated Capture Hover Card Popup -->
          <rect x="52" y="88" width="268" height="262" rx="10" fill="#ffffff" stroke="#d4d4d8"/>
          <text x="70" y="116" fill="#71717a" font-family="${MONO}" font-size="10">enrich:capture.hoverCard</text>
          <text x="70" y="142" fill="#18181b" font-family="${MONO}" font-size="14" font-weight="700">STM32H743VIT6</text>
          <rect x="240" y="126" width="62" height="22" rx="11" fill="#ecfdf5"/>
          <text x="271" y="141" fill="#047857" font-family="${SANS}" font-size="10.5" font-weight="600" text-anchor="middle">在产</text>
          <line x1="70" y1="160" x2="302" y2="160" stroke="#f4f4f5"/>

          <g font-size="11.5">
            <text x="70" y="188" fill="#71717a" font-family="${SANS}">ERP 料号</text>
            <text x="302" y="188" fill="#18181b" font-family="${MONO}" font-weight="600" text-anchor="end">MAT-MCU-0042</text>

            <text x="70" y="218" fill="#71717a" font-family="${SANS}">AVL 优选级</text>
            <text x="302" y="218" fill="#18181b" font-family="${SANS}" font-weight="600" text-anchor="end">A 级优选</text>

            <text x="70" y="248" fill="#71717a" font-family="${SANS}">核验封装</text>
            <text x="302" y="248" fill="#18181b" font-family="${MONO}" text-anchor="end">LQFP-100</text>

            <text x="70" y="278" fill="#71717a" font-family="${SANS}">最小投影</text>
            <text x="302" y="278" fill="#52525b" font-family="${MONO}" font-size="10.5" text-anchor="end">{mpn,fp,val}</text>
          </g>
          <rect x="70" y="304" width="232" height="28" rx="6" fill="#f4f4f5"/>
          <text x="186" y="322" fill="#52525b" font-family="${SANS}" font-size="11" text-anchor="middle">不外传完整原理图与网络名</text>

          <!-- Right QA Hook Findings -->
          <rect x="336" y="88" width="252" height="262" rx="10" fill="#fafafa" stroke="#e4e4e7"/>
          <text x="354" y="116" fill="#18181b" font-family="${SANS}" font-size="12" font-weight="600">Design QA 联动规则</text>
          <text x="354" y="134" fill="#71717a" font-family="${MONO}" font-size="10.5">check:design_qa</text>

          <rect x="354" y="154" width="216" height="58" rx="7" fill="#ffffff" stroke="#e4e4e7"/>
          <text x="366" y="176" fill="#b91c1c" font-family="${SANS}" font-size="11.5" font-weight="600">缺失 MPN 型号（2）</text>
          <text x="366" y="198" fill="#71717a" font-family="${MONO}" font-size="10.5">R34, C19 未填写 MPN</text>

          <rect x="354" y="226" width="216" height="58" rx="7" fill="#ffffff" stroke="#e4e4e7"/>
          <text x="366" y="248" fill="#b45309" font-family="${SANS}" font-size="11.5" font-weight="600">封装不匹配（1）</text>
          <text x="366" y="270" fill="#71717a" font-family="${MONO}" font-size="10.5">U7: SOIC-8 ≠ TSSOP-8</text>

          <text x="354" y="324" fill="#71717a" font-family="${SANS}" font-size="11">QuickJS-ng 受控只读沙箱执行</text>
        `,
      })

    default:
      return wrapAppWindow({
        title: entry.displayName?.zh || entry.id,
        subtitle: `v${entry.version}`,
        body: `
          <rect x="52" y="92" width="536" height="254" rx="8" fill="#fafafa" stroke="#e4e4e7"/>
          <text x="72" y="136" fill="#18181b" font-family="${SANS}" font-size="18" font-weight="600">${escXml(entry.displayName?.zh || entry.id)}</text>
          <text x="72" y="166" fill="#71717a" font-family="${MONO}" font-size="12">${escXml(entry.id)}</text>
        `,
      })
  }
}

function buildScorecard(entry, manifest) {
  const runtimes = Array.isArray(entry.runtimes) ? entry.runtimes : []
  const isNative = runtimes.some((r) => r === 'skill' || r === 'tcl' || r === 'process')
  const isAsset = entry.category === 'asset'
  const isWebui = entry.category === 'webui'

  const passed = [
    {
      id: 'integrity',
      title: '制品完整性校验',
      summary: `确定性 .bfpkg 归档与 SHA-256（${String(entry.downloadSha256 || '').slice(0, 12)}…）一致。`,
    },
    {
      id: 'manifest-v1',
      title: 'Manifest v1 契约合规',
      summary: `通过 bfpm check 静态安全扫描与安全解包边界校验（≤50 MB / ≤500 文件），SPDX 协议 ${entry.license || 'MIT'}。`,
    },
    {
      id: 'transparency',
      title: '源码透明可审计',
      summary: entry.isOpaque
        ? '包含不透明/闭源产物，运行前需二次确认。'
        : '全明文开源代码，零加密二进制（.ile/.cxt/.dll）或混淆脚本。',
    },
  ]

  if (isAsset) {
    passed.push({
      id: 'zero-code-asset',
      title: '零代码数据资产槽位',
      summary: `仅向宿主受控槽位（${entry.slot || 'asset'}）注册只读 JSON 预设，应用前预览差异，无任何可执行代码。`,
    })
  } else if (isWebui) {
    passed.push({
      id: 'webui-isolation',
      title: '隔离 WebUI iframe + QuickJS-ng 沙箱',
      summary: '界面通过 bfplugin:// 协议与 sandbox="allow-scripts" 隔离运行，禁用直连网络与本地存储，仅经 @boomflow/sdk RPC 通信。',
    })
  } else if (isNative) {
    passed.push({
      id: 'ascii-namespace',
      title: '纯 7-bit ASCII 与命名空间隔离',
      summary: '原生 SKILL/Tcl 源码严格纯 ASCII 兼容 SPB 16.6–25.1，使用独立前缀/命名空间并遵守宿主恢复声明。',
    })
  } else {
    passed.push({
      id: 'quickjs-sandbox',
      title: 'QuickJS-ng 受控沙箱执行',
      summary: '仅读取深度冻结的只读 EDA IR，无文件系统/网络/进程逃逸，写入变更严格经 Plan → Preview → Apply 冻结确认。',
    })
  }

  const capabilities = []
  const manifestPerms = manifest?.permissions && typeof manifest.permissions === 'object' ? manifest.permissions : {}
  const permNames = Array.isArray(entry.permissions) ? entry.permissions : []

  const permLabels = {
    'allegro.read': '读取 Allegro PCB 板卡数据',
    'allegro.write': '修改 Allegro PCB 设计（需预览确认）',
    'capture.read': '读取 OrCAD Capture 原理图数据',
    'capture.write': '修改 OrCAD Capture 属性/设计',
    'fs.write': '在受限目录（$designDir / $pluginData）写入文件',
    network: '受控网络请求代理',
  }

  for (const p of permNames) {
    const rawDetail = manifestPerms[p]
    let detail = ''
    if (typeof rawDetail === 'string') {
      detail = rawDetail
    } else if (rawDetail && typeof rawDetail === 'object' && rawDetail.reason) {
      const scopes = Array.isArray(rawDetail.scope) ? `（范围：${rawDetail.scope.join(', ')}）` : ''
      detail = `${rawDetail.reason}${scopes}`
    }
    capabilities.push({
      id: p,
      label: permLabels[p] || p,
      detail: detail || '已在插件清单中声明并受宿主权限模型约束。',
      level: p.endsWith('.write') || isNative ? 'elevated' : 'standard',
    })
  }

  if (capabilities.length === 0) {
    capabilities.push({
      id: 'asset.readonly',
      label: '仅注册只读数据预设',
      detail: '不请求任何 EDA 写入、文件系统或网络权限。',
      level: 'standard',
    })
  }

  if (isNative) {
    capabilities.push({
      id: 'native.eda.runtime',
      label: `原生 ${runtimes.map((r) => r.toUpperCase()).join('/')} 脚本运行时`,
      detail: '在 EDA 宿主进程中运行，安装和首次执行前桌面端会强制弹出高权限确认提示。',
      level: 'elevated',
    })
  }

  return {
    healthScore: entry.isOpaque ? 2 : 4,
    healthLabel: entry.isOpaque ? '需注意' : '优秀',
    reviewStatus: 'passed',
    reviewLabel: '已通过',
    reviewScore: entry.isOpaque ? 3 : 4,
    passed,
    capabilities,
  }
}

function main() {
  const catalogDir = resolveCatalogDir()
  if (!catalogDir) {
    if (fs.existsSync(GENERATED_DATA_PATH) && fs.existsSync(path.join(PUBLIC_PLUGINS_DIR, 'index.json'))) {
      console.log('[sync-plugins] Sibling plugins-catalog not found; keeping existing synced static assets.')
      return
    }
    throw new Error(
      'BoomFlow plugins-catalog/ directory not found. Set BOOMFLOW_PLUGINS_CATALOG_DIR or place BoomFlow next to BoomFlowWeb.'
    )
  }

  const sourceIndexPath = path.join(catalogDir, 'index.json')
  const rawIndex = JSON.parse(fs.readFileSync(sourceIndexPath, 'utf8'))
  const plugins = Array.isArray(rawIndex.plugins) ? rawIndex.plugins : []

  ensureDir(PUBLIC_PLUGINS_DIR)
  if (fs.existsSync(PUBLIC_COVERS_DIR)) {
    fs.rmSync(PUBLIC_COVERS_DIR, { recursive: true, force: true })
  }
  ensureDir(PUBLIC_COVERS_DIR)
  ensureDir(path.dirname(GENERATED_DATA_PATH))

  // 1. Copy public/plugins/index.json & public/plugins/packages/** byte-for-byte for BoomFlow Desktop
  const publicPackagesDir = path.join(PUBLIC_PLUGINS_DIR, 'packages')
  if (fs.existsSync(publicPackagesDir)) {
    fs.rmSync(publicPackagesDir, { recursive: true, force: true })
  }
  copyDirRecursive(path.join(catalogDir, 'packages'), publicPackagesDir)
  fs.copyFileSync(sourceIndexPath, path.join(PUBLIC_PLUGINS_DIR, 'index.json'))

  // 2. Enrich each plugin with README, manifest details, bespoke cover SVG, and Paseo-style scorecard
  const enriched = plugins.map((entry, idx) => {
    const pluginSrcDir = path.join(catalogDir, 'plugins', entry.id)
    const manifestPath = path.join(pluginSrcDir, 'boomflow-plugin.json')
    const readmePath = path.join(pluginSrcDir, 'README.md')
    const overviewPath = path.join(pluginSrcDir, 'OVERVIEW.md')
    const changelogPath = path.join(pluginSrcDir, 'CHANGELOG.md')

    const manifest = fs.existsSync(manifestPath)
      ? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
      : null
    const readme = fs.existsSync(overviewPath)
      ? fs.readFileSync(overviewPath, 'utf8')
      : fs.existsSync(readmePath)
        ? fs.readFileSync(readmePath, 'utf8')
        : ''
    const changelog = fs.existsSync(changelogPath)
      ? fs.readFileSync(changelogPath, 'utf8')
      : ''

    // Verify local .bfpkg SHA-256 parity
    const relDownload = String(entry.downloadUrl || '').replace(/^\/+/, '')
    const pkgFile = path.join(PUBLIC_PLUGINS_DIR, relDownload)
    if (!fs.existsSync(pkgFile)) {
      throw new Error(`Missing synced .bfpkg for ${entry.id}@${entry.version}: ${pkgFile}`)
    }
    const actualSha = sha256File(pkgFile)
    if (entry.downloadSha256 && actualSha !== entry.downloadSha256.toLowerCase()) {
      throw new Error(`SHA-256 mismatch for ${entry.id}@${entry.version}: index=${entry.downloadSha256} actual=${actualSha}`)
    }

    // Cover & screenshots (prefer real images if present, else generate crisp bespoke EDA SVG cover)
    const screenshots = []
    const realCoverPng = path.join(pluginSrcDir, 'cover.png')
    let coverUrl = `/plugins/covers/${entry.id}.svg`
    if (fs.existsSync(realCoverPng)) {
      const target = path.join(PUBLIC_COVERS_DIR, `${entry.id}.png`)
      fs.copyFileSync(realCoverPng, target)
      coverUrl = `/plugins/covers/${entry.id}.png`
      screenshots.push(coverUrl)
    } else {
      const svgContent = generateCoverSvg(entry)
      fs.writeFileSync(path.join(PUBLIC_COVERS_DIR, `${entry.id}.svg`), svgContent, 'utf8')
      screenshots.push(coverUrl)
    }

    const screenshotsDir = path.join(pluginSrcDir, 'screenshots')
    if (fs.existsSync(screenshotsDir) && fs.statSync(screenshotsDir).isDirectory()) {
      const files = fs.readdirSync(screenshotsDir).filter((n) => /\.(png|jpe?g|webp|svg)$/i.test(n)).sort()
      for (const f of files) {
        const dst = path.join(PUBLIC_COVERS_DIR, `${entry.id}-${f}`)
        fs.copyFileSync(path.join(screenshotsDir, f), dst)
        screenshots.push(`/plugins/covers/${entry.id}-${f}`)
      }
    }

    const commands = Array.isArray(manifest?.contributes?.commands)
      ? manifest.contributes.commands.map((c) => ({
          id: c.id,
          host: c.host,
          runtime: c.runtime,
          execution: c.execution,
          operations: Array.isArray(c.operations) ? c.operations : [],
        }))
      : []

    const hooks = Array.isArray(manifest?.contributes?.hooks)
      ? manifest.contributes.hooks.map((h) => ({
          event: h.event,
          command: h.command,
        }))
      : []

    const sourceRepoUrl = `https://github.com/boooomkoko/BoomFlow/tree/main/plugins-catalog/plugins/${entry.id}`
    const publishedAt = new Date(rawIndex.issuedAtMs || Date.now()).toISOString().slice(0, 10)

    return {
      ...entry,
      featured: FEATURED_PLUGIN_IDS.has(entry.id),
      order: idx,
      coverUrl,
      screenshots,
      publicDownloadUrl: `/plugins/${relDownload}`,
      sourceRepoUrl,
      readme,
      changelog,
      commands,
      hooks,
      publishedAt,
      updatedAt: publishedAt,
      scorecard: buildScorecard(entry, manifest),
      releases: [
        {
          version: entry.version,
          publishedAt,
          sizeBytes: entry.sizeBytes,
          downloadSha256: entry.downloadSha256,
          downloadUrl: `/plugins/${relDownload}`,
          notes:
            changelog.trim() ||
            `首发版本 v${entry.version}：${entry.displayName?.zh || entry.id}，已通过 Manifest v1 契约校验与确定性 .bfpkg 打包。`,
        },
      ],
    }
  })

  const authors = Array.from(new Set(enriched.map((p) => p.publisher)))
  const generatedPayload = {
    schemaVersion: rawIndex.schemaVersion || 1,
    serial: rawIndex.serial || 1,
    issuedAtMs: rawIndex.issuedAtMs || Date.now(),
    expiresAtMs: rawIndex.expiresAtMs || 0,
    authorCount: authors.length,
    pluginCount: enriched.length,
    revocationCount: Array.isArray(rawIndex.revocations) ? rawIndex.revocations.length : 0,
    plugins: enriched,
  }

  fs.writeFileSync(GENERATED_DATA_PATH, `${JSON.stringify(generatedPayload, null, 2)}\n`, 'utf8')
  console.log(
    `[sync-plugins] Synced ${enriched.length} plugin(s) from ${catalogDir} -> public/plugins/ & src/data/plugins-catalog.generated.json`
  )
}

main()
