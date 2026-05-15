"use client"

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { CardDecorator } from '@/components/ui/card-decorator'
import { Code, Workflow, Plug, RefreshCw } from 'lucide-react'

const smoothScrollTo = (targetId: string) => {
  const element = document.querySelector(targetId)
  if (element) {
    element.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }
}

const values = [
  {
    icon: Code,
    title: 'EDA 专业工具',
    description: '每个工具都针对 PCB 设计场景精心打造，深度适配 Cadence 工作流。'
  },
  {
    icon: Workflow,
    title: '自动化效率',
    description: '将重复繁琐的操作自动化，让你专注于设计本身，大幅提升工作效率。'
  },
  {
    icon: Plug,
    title: '无缝集成',
    description: '通过本地 Bridge 与运行中的 OrCAD Capture 和 Allegro 实例实时通信。'
  },
  {
    icon: RefreshCw,
    title: '持续更新',
    description: '工具集持续迭代，新功能定期上线，紧跟 EDA 行业发展需求。'
  }
]

export function AboutSection() {
  return (
    <section id="about" className="py-24 sm:py-32">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-4xl text-center mb-16">
          <Badge variant="outline" className="mb-4">
            关于 BoomFlow
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-6">
            为 PCB 设计师而生
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            BoomFlow 致力于为 Cadence 用户提供最实用的自动化工具集。
            我的使命是让每一位 PCB 设计师都能从繁琐的重复操作中解放出来，专注于更有价值的设计工作。
          </p>
        </div>

        {/* Modern Values Grid with Enhanced Design */}
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 xl:grid-cols-4 mb-12">
          {values.map((value, index) => (
            <Card key={index} className='group shadow-xs py-2'>
              <CardContent className='p-8'>
                <div className='flex flex-col items-center text-center'>
                  <CardDecorator>
                    <value.icon className='h-6 w-6' aria-hidden />
                  </CardDecorator>
                  <h3 className='mt-6 font-medium text-balance'>{value.title}</h3>
                  <p className='text-muted-foreground mt-3 text-sm'>{value.description}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Call to Action */}
        <div className="mt-16 text-center">
          <div className="flex items-center justify-center gap-2 mb-6">
            <span className="text-muted-foreground">专注 EDA 效率提升</span>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="cursor-pointer"
              onClick={(e) => {
                e.preventDefault()
                smoothScrollTo('#pricing')
              }}
            >
              下载
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="cursor-pointer"
              onClick={(e) => {
                e.preventDefault()
                smoothScrollTo('#features')
              }}
            >
              了解更多功能
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
