"use client"

import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { MessageCircle } from 'lucide-react'

export function ContactSection() {

  return (
    <section id="contact" className="py-24 sm:py-32 bg-muted/40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <Badge variant="outline" className="mb-4">联系我</Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            加入用户交流群
          </h2>
          <p className="text-lg text-muted-foreground">
            扫码加入微信交流群，与其他 PCB 设计师一起交流使用心得，获取最新功能动态。
          </p>
        </div>

        <div className="mx-auto max-w-md">
          <Card>
            <CardContent className="p-8 flex flex-col items-center gap-6">
              {/* WeChat group QR code placeholder */}
              <div className="w-64 h-64 bg-muted rounded-lg flex items-center justify-center border-2 border-dashed border-muted-foreground/25">
                <div className="text-center text-muted-foreground">
                  <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">微信群二维码</p>
                  <p className="text-xs mt-1">（待替换）</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground text-center">
                微信扫码加入 BoomFlow 用户交流群
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
