"use client"

import { useState, useEffect } from 'react'
import { Download, Check, Monitor } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

const configuredOtaBase = process.env.NEXT_PUBLIC_OTA_BASE_URL?.replace(/\/$/, '')
const OTA_BASE = configuredOtaBase || 'https://ota.flow.boooom.cn'
const RELEASE_CHANNEL = 'stable'
const RELEASE_PLATFORM = 'windows'
const RELEASE_ARCH = 'x86_64'

type LatestReleaseResponse = {
  version?: string
  files?: string[]
}

function buildLatestReleaseUrl() {
  const params = new URLSearchParams({
    channel: RELEASE_CHANNEL,
    platform: RELEASE_PLATFORM,
    arch: RELEASE_ARCH,
  })
  return `${OTA_BASE}/api/public/releases/latest?${params.toString()}`
}

function buildArtifactUrl(filename: string) {
  return `${OTA_BASE}/ota/${RELEASE_CHANNEL}/${RELEASE_PLATFORM}/${RELEASE_ARCH}/${encodeURIComponent(filename)}`
}

export function PricingSection() {
  const [downloadUrl, setDownloadUrl] = useState<string>('#')
  const [version, setVersion] = useState<string>('')

  useEffect(() => {
    fetch(buildLatestReleaseUrl())
      .then(res => res.json())
      .then((data: LatestReleaseResponse) => {
        const latestFile = data.files?.find(file => file.toLowerCase().endsWith('.exe'))
        if (latestFile) {
          setDownloadUrl(buildArtifactUrl(latestFile))
        }
        if (data.version) setVersion(data.version)
      })
      .catch(() => {})
  }, [])

  return (
    <section id="pricing" className="py-24 sm:py-32">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center mb-12">
          <Badge variant="outline" className="mb-4">软件下载</Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            下载 BoomFlow，完全免费
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            下载安装即可开始提升你的 PCB 设计效率。
          </p>
        </div>

        {/* Download Card */}
        <div className="mx-auto max-w-lg">
          <Card className="text-center shadow-xl ring-1 ring-foreground/10">
            <CardContent className="p-10 space-y-8">
              <div className="flex justify-center">
                <div className="p-4 bg-primary/10 rounded-2xl">
                  <Monitor className="h-12 w-12 text-primary" />
                </div>
              </div>

              <div>
                <h3 className="text-2xl font-bold mb-2">BoomFlow for Windows</h3>
                <p className="text-muted-foreground text-sm">
                  {version ? `最新版本 v${version}` : '支持 Windows 10/11'} · 约 5MB
                </p>
              </div>

              <Button size="lg" className="w-full text-base cursor-pointer" asChild>
                <a href={downloadUrl}>
                  <Download className="mr-2 h-5 w-5" />
                  下载
                </a>
              </Button>

              <div className="text-left">
                <p className="text-sm font-medium mb-4">版本兼容性：</p>
                <ul className="space-y-3 text-sm text-muted-foreground">
                  <li className="flex items-center gap-3">
                    <Check className="text-primary size-4 flex-shrink-0" strokeWidth={2.5} />
                    <span>OrCAD Capture 17.2 及以上</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="text-primary size-4 flex-shrink-0" strokeWidth={2.5} />
                    <span>Allegro PCB Editor 17.2 及以上</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="text-primary size-4 flex-shrink-0" strokeWidth={2.5} />
                    <span>Windows 10 / 11</span>
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Note */}
        <div className="mt-12 text-center">
          <p className="text-muted-foreground text-sm">
            有疑问或需要帮助？{' '}
            <Button variant="link" className="p-0 h-auto cursor-pointer text-sm" asChild>
              <a href="#contact">联系我</a>
            </Button>
          </p>
        </div>
      </div>
    </section>
  )
}
