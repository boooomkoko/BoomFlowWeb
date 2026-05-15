"use client"

import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'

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
            扫码添加作者微信好友，备注「BoomFlow」，即可被邀请加入用户交流群，与其他 PCB 设计师一起交流使用心得，获取最新功能动态。
          </p>
        </div>

        <div className="mx-auto max-w-3xl grid grid-cols-1 sm:grid-cols-2 gap-8">
          <Card>
            <CardContent className="flex flex-col items-center gap-6">
              <Image
                src="/微信二维码.png"
                alt="微信二维码"
                width={320}
                height={320}
                className="rounded-lg"
              />
              <div className="text-center">
                <p className="text-sm font-medium mb-1">添加作者微信</p>
                <p className="text-xs text-muted-foreground">
                  邀请入群
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-col items-center gap-6">
              <Image
                src="/QQ群.jpg"
                alt="QQ群二维码"
                width={320}
                height={320}
                className="rounded-lg"
              />
              <div className="text-center">
                <p className="text-sm font-medium mb-1">QQ 扫码入群</p>
                <p className="text-xs text-muted-foreground">
                  直接扫码加入 BoomFlow 用户交流群
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}
