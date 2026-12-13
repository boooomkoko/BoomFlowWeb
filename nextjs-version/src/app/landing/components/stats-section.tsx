"use client"

import {
  Layers,
  Package,
  Cpu,
  Code2,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { DotPattern } from '@/components/dot-pattern'

const stats = [
  {
    icon: Layers,
    value: '16.6 – 24.1',
    label: '全系列 SPB 兼容',
    description: '32 位 16.6 (Tcl 8.4 + step pkg map) 至 24.1 多版本隔离',
  },
  {
    icon: Package,
    value: '21 款',
    label: '内置 EDA 效率工具',
    description: 'Capture 5 款 + Allegro 17 款，覆盖建库、体检、对比到发板',
  },
  {
    icon: Cpu,
    value: '0 依赖',
    label: '纯 Go 原生桥接',
    description: '免装 Node.js / Python，HMAC 鉴权 + 双端实时事件流',
  },
  {
    icon: Code2,
    value: 'MIT 开源',
    label: '双源 OTA · 永久免费',
    description: '国内主源高速直连 + GitHub 自动回退，全明文无加密交付',
  },
]

export function StatsSection() {
  return (
    <section className="py-12 sm:py-16 relative border-y border-border/50">
      <div className="absolute inset-0 bg-gradient-to-r from-primary/6 via-transparent to-primary/6 pointer-events-none" />
      <DotPattern className="opacity-50" size="md" fadeStyle="circle" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((stat, index) => (
            <Card
              key={index}
              className="text-center bg-background/80 backdrop-blur-sm border-border/60 py-0 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
            >
              <CardContent className="p-5 sm:p-6">
                <div className="flex justify-center mb-3.5">
                  <div className="p-2.5 bg-primary/10 rounded-xl">
                    <stat.icon className="h-5 w-5 text-primary" />
                  </div>
                </div>
                <div className="space-y-1">
                  <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                    {stat.value}
                  </h3>
                  <p className="text-sm sm:text-base font-semibold text-foreground">{stat.label}</p>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {stat.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
