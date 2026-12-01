import type { Metadata } from 'next'
import { LandingPageContent } from './landing/landing-page-content'

export default function HomePage() {
  return <LandingPageContent />
}

export const metadata: Metadata = {
  title: 'BoomFlow - 开源 Cadence PCB 设计效率工具',
  description: 'BoomFlow 是一款基于 MIT 协议开源的桌面效率工具，专为 Cadence OrCAD Capture 和 Allegro 用户打造，零 Node.js 依赖，提供自动化工具集与 GitHub Releases 自动更新。',
  keywords: ['BoomFlow', 'PCB', 'EDA', 'OrCAD', 'Allegro', 'Cadence', 'PCB设计', '自动化工具', '开源', 'Tauri'],
  openGraph: {
    title: 'BoomFlow - 开源 Cadence PCB 设计效率工具',
    description: 'MIT 开源的 Cadence OrCAD Capture & Allegro 桌面效率工具集，零 Node.js 依赖，原生 Go 桥接，提升 EDA 工作流效率。',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BoomFlow - 开源 Cadence PCB 设计效率工具',
    description: 'MIT 开源的 Cadence OrCAD Capture & Allegro 桌面效率工具集，零 Node.js 依赖，原生 Go 桥接，提升 EDA 工作流效率。',
  },
}
