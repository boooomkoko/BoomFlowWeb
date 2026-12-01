"use client"

import {
  Package,
  Code2,
  Cpu,
  Zap
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { DotPattern } from '@/components/dot-pattern'

const stats = [
  {
    icon: Code2,
    value: 'MIT',
    label: '完全开源免费',
    description: 'GitHub 公开源码，无任何功能限制'
  },
  {
    icon: Package,
    value: '15+',
    label: 'EDA 效率工具',
    description: '覆盖 Allegro 与 OrCAD Capture'
  },
  {
    icon: Cpu,
    value: '0 依赖',
    label: '原生 Go 桥接',
    description: '免装 Node.js，下载即连即用'
  },
  {
    icon: Zap,
    value: 'Tauri v2',
    label: '原生轻量框架',
    description: '安装包仅数 MB，内存占用极低'
  }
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
                  <p className="text-xs sm:text-sm text-muted-foreground">{stat.description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
