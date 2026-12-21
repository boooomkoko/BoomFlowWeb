"use client"

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { AlertCircle, ExternalLink, Loader2, MessageSquarePlus, RefreshCw } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { GitHubIcon } from '@/components/github-icon'
import { formatWeChatGroupExpiryDate, useWeChatGroupQr } from '@/lib/community-qr'
import { GITHUB_ISSUES_URL, GITHUB_REPO_URL } from '@/lib/github-release'

export function ContactSection() {
  const sectionRef = useRef<HTMLElement | null>(null)
  const [nearViewport, setNearViewport] = useState(false)
  const { qr: wechatQr, reload: reloadWechatQr, markImageError } = useWeChatGroupQr(nearViewport)
  const [loadedImageUrl, setLoadedImageUrl] = useState('')

  // Lazy-trigger the version check only when the visitor scrolls near #contact (or jumps via anchor)
  // so bounces at the top of the landing page consume zero backend bandwidth.
  useEffect(() => {
    if (nearViewport) return
    const target = sectionRef.current
    if (!target || typeof IntersectionObserver === 'undefined') {
      setNearViewport(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNearViewport(true)
          observer.disconnect()
        }
      },
      { rootMargin: '400px 0px' }
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [nearViewport])

  const wechatExpiryDate =
    wechatQr.status === 'ready' || wechatQr.status === 'expired'
      ? formatWeChatGroupExpiryDate(wechatQr.expiresAt)
      : ''

  const wechatSubtitle = (() => {
    if (wechatQr.status === 'loading') {
      return '正在检查最新微信群二维码...'
    }
    if (wechatQr.status === 'ready') {
      if (wechatQr.note) return wechatQr.note
      if (wechatExpiryDate) {
        return `群二维码有效期至 ${wechatExpiryDate}（每 7 天更新）`
      }
      return '群二维码每 7 天定期更新，微信扫码直接入群'
    }
    if (wechatQr.status === 'expired') {
      return '等待作者上传新的 7 天群码，可先扫码加入右侧 QQ 群'
    }
    if (wechatQr.status === 'unconfigured') {
      return '群二维码暂未上传，请稍后刷新或先加入右侧 QQ 群'
    }
    return '无法连接群码服务，请重试或先扫码加入右侧 QQ 群'
  })()

  const wechatImgLoaded =
    wechatQr.status === 'ready' && loadedImageUrl === wechatQr.imageUrl

  return (
    <section ref={sectionRef} id="contact" className="py-20 sm:py-28 bg-muted/40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-14">
          <Badge variant="outline" className="mb-4 rounded-full px-3.5 py-1">
            社区与交流
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            加入开源社区与用户交流群
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            扫码直接加入微信群或 QQ 群，与其他硬件工程师交流技巧、反馈 Bug 与讨论新功能。
          </p>
        </div>

        <div className="mx-auto max-w-4xl grid grid-cols-1 sm:grid-cols-2 gap-6">
          <Card className="border-border/70 shadow-sm transition-all duration-300 hover:shadow-md">
            <CardContent className="p-6 flex flex-col items-center gap-5">
              {/* White quiet-zone wrapper ensures scannability in both Light & Dark themes */}
              {wechatQr.status === 'ready' ? (
                <div className="relative w-full h-96 sm:h-[420px] rounded-xl bg-white p-2 border border-border/40 flex items-center justify-center overflow-hidden">
                  {!wechatImgLoaded ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white text-zinc-500">
                      <Loader2 className="h-6 w-6 animate-spin" />
                      <span className="text-xs">加载微信群二维码...</span>
                    </div>
                  ) : null}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={wechatQr.imageUrl}
                    alt="BoomFlow 微信用户交流群二维码"
                    className={`max-h-full max-w-full w-auto h-auto object-contain rounded-md transition-opacity duration-200 ${
                      wechatImgLoaded ? 'opacity-100' : 'opacity-0'
                    }`}
                    onLoad={() => setLoadedImageUrl(wechatQr.imageUrl)}
                    onError={markImageError}
                  />
                </div>
              ) : wechatQr.status === 'loading' ? (
                <div className="w-full h-96 sm:h-[420px] rounded-xl bg-muted/50 p-4 border border-border/60 flex flex-col items-center justify-center gap-2.5 text-muted-foreground">
                  <Loader2 className="h-6 w-6 animate-spin" />
                  <span className="text-xs sm:text-sm">正在检查最新群二维码...</span>
                </div>
              ) : (
                <div className="w-full h-96 sm:h-[420px] rounded-xl bg-muted/50 p-5 border border-dashed border-border/80 flex flex-col items-center justify-center gap-3 text-center">
                  <AlertCircle className="h-7 w-7 text-muted-foreground" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">
                      {wechatQr.status === 'expired'
                        ? '当前微信群二维码已过期'
                        : wechatQr.status === 'unconfigured'
                          ? '微信群二维码暂未上传'
                          : '无法加载微信群二维码'}
                    </p>
                    <p className="text-xs text-muted-foreground max-w-[220px]">
                      {wechatQr.status === 'expired' && wechatExpiryDate
                        ? `该群码已于 ${wechatExpiryDate} 过期`
                        : '可点击下方刷新或先扫码加入右侧 QQ 群'}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="cursor-pointer gap-1.5"
                    onClick={reloadWechatQr}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>重新获取</span>
                  </Button>
                </div>
              )}

              <div className="text-center">
                <p className="text-base font-semibold mb-1">微信扫码加入交流群</p>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  {wechatSubtitle}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/70 shadow-sm transition-all duration-300 hover:shadow-md">
            <CardContent className="p-6 flex flex-col items-center gap-5">
              <div className="w-full h-96 sm:h-[420px] rounded-xl bg-white p-2 border border-border/40 flex items-center justify-center overflow-hidden">
                <Image
                  src="/QQ群.jpg"
                  alt="BoomFlow QQ 用户交流群二维码"
                  width={360}
                  height={400}
                  className="max-h-full w-auto object-contain rounded-md"
                />
              </div>
              <div className="text-center">
                <p className="text-base font-semibold mb-1">QQ 扫码直接入群</p>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  获取更新通知、插件技巧与工程经验分享
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* GitHub Issues & Contributions Strip */}
        <div className="mx-auto max-w-4xl mt-6">
          <Card className="border-border/70 bg-background/80">
            <CardContent className="p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 text-center sm:text-left">
                <div className="hidden sm:flex p-2.5 rounded-xl bg-primary/10 text-primary shrink-0">
                  <GitHubIcon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-sm sm:text-base">遇到 Bug 或想提新工具需求？</p>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                    欢迎直接在 GitHub 提交 Issue 或发起 Pull Request，一起把 BoomFlow 做得更好用。
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <Button size="sm" className="cursor-pointer gap-1.5" asChild>
                  <a href={GITHUB_ISSUES_URL} target="_blank" rel="noopener noreferrer">
                    <MessageSquarePlus className="h-4 w-4" />
                    <span>提交 Issue</span>
                  </a>
                </Button>
                <Button size="sm" variant="outline" className="cursor-pointer gap-1.5" asChild>
                  <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer">
                    <span>GitHub</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
