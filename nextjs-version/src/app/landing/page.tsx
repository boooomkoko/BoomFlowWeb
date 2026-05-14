import type { Metadata } from 'next'
import { LandingPageContent } from './landing-page-content'

// Metadata for the landing page
export const metadata: Metadata = {
  title: 'BoomFlow - PCB 设计效率工具',
  description: 'BoomFlow 是一款专为 Cadence OrCAD Capture 和 Allegro 用户打造的 PCB 设计辅助桌面应用，提供自动化工具集，提升 EDA 工作流效率。',
  keywords: ['BoomFlow', 'PCB', 'EDA', 'OrCAD', 'Allegro', 'Cadence', 'PCB设计', '自动化工具'],
  openGraph: {
    title: 'BoomFlow - PCB 设计效率工具',
    description: '专为 Cadence OrCAD Capture 和 Allegro 用户打造的 PCB 设计辅助桌面应用，提供自动化工具集，提升 EDA 工作流效率。',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BoomFlow - PCB 设计效率工具',
    description: '专为 Cadence OrCAD Capture 和 Allegro 用户打造的 PCB 设计辅助桌面应用，提供自动化工具集，提升 EDA 工作流效率。',
  },
}

export default function LandingPage() {
  return <LandingPageContent />
}
