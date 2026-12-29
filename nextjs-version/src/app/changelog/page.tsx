import type { Metadata } from 'next'
import { getReleasesManifest } from '@/lib/site-content'
import { SITE_NAME, SITE_URL } from '@/lib/seo'
import { ChangelogClient } from './changelog-client'

export const metadata: Metadata = {
  title: '更新日志',
  description:
    'BoomFlow 完整版本演进与更新日志：覆盖 v0.2.0 立创一键建库、v0.3.x Gerber V2 / 封装库工作台 / iBOM / PCB Diff、v0.4.0 BEM 阻抗与插件生态及 v0.4.1 实验性 2.5D DC IR 仿真。',
  alternates: {
    canonical: '/changelog/',
  },
  openGraph: {
    title: `更新日志 | ${SITE_NAME}`,
    description:
      '查看 BoomFlow 全部历史发行版本更新内容、升级说明与全栈验证记录。',
    url: `${SITE_URL}/changelog/`,
    siteName: SITE_NAME,
    locale: 'zh_CN',
    type: 'website',
  },
}

export default function ChangelogPage() {
  const manifest = getReleasesManifest()

  return <ChangelogClient manifest={manifest} />
}
