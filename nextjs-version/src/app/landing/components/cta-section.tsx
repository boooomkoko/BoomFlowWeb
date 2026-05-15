"use client"

import { ArrowRight, TrendingUp, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

const smoothScrollTo = (targetId: string) => {
  const element = document.querySelector(targetId)
  if (element) {
    element.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }
}

export function CTASection() {
  return (
    <section className='py-16 lg:py-24 bg-muted/80'>
      <div className='container mx-auto px-4 lg:px-8'>
        <div className='mx-auto max-w-4xl'>
          <div className='text-center'>
            <div className='space-y-8'>
              {/* Badge and Stats */}
              <div className='flex flex-col items-center gap-4'>
                <Badge variant='outline' className='flex items-center gap-2'>
                  <TrendingUp className='size-3' />
                  PCB 效率工具
                </Badge>

                <div className='text-muted-foreground flex items-center gap-4 text-sm'>
                  <span className='flex items-center gap-1'>
                    <div className='size-2 rounded-full bg-green-500' />
                    15+ 工具
                  </span>
                  <Separator orientation='vertical' className='!h-4' />
                  <span>~5MB 轻量</span>
                  <Separator orientation='vertical' className='!h-4' />
                  <span>Tauri 驱动</span>
                </div>
              </div>

              {/* Main Content */}
              <div className='space-y-6'>
                <h1 className='text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl'>
                  立即提升你的
                  <span className='flex sm:inline-flex justify-center'>
                    <span className='relative mx-2'>
                      <span className='bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent'>
                        PCB 设计效率
                      </span>
                      <div className='absolute start-0 -bottom-2 h-1 w-full bg-gradient-to-r from-primary/30 to-secondary/30' />
                    </span>
                  </span>
                </h1>

                <p className='text-muted-foreground mx-auto max-w-2xl text-balance lg:text-xl'>
                  告别重复繁琐的手动操作，让 BoomFlow 自动化工具帮你节省时间，专注于更有价值的设计工作。
                </p>
              </div>

              {/* CTA Buttons */}
              <div className='flex flex-col justify-center gap-4 sm:flex-row sm:gap-6'>
                <Button
                  size='lg'
                  className='cursor-pointer px-8 py-6 text-lg font-medium'
                  onClick={(e) => {
                    e.preventDefault()
                    smoothScrollTo('#pricing')
                  }}
                >
                  <Package className='me-2 size-5' />
                  下载
                </Button>
                <Button
                  variant='outline'
                  size='lg'
                  className='cursor-pointer px-8 py-6 text-lg font-medium group'
                  onClick={(e) => {
                    e.preventDefault()
                    smoothScrollTo('#features')
                  }}
                >
                  了解更多
                  <ArrowRight className='ms-2 size-4 transition-transform group-hover:translate-x-1' />
                </Button>
              </div>

              {/* Trust Indicators */}
              <div className='text-muted-foreground flex flex-wrap items-center justify-center gap-6 text-sm'>
                <div className='flex items-center gap-2'>
                    <div className='size-2 rounded-full bg-green-600 dark:bg-green-400 me-1' />
                  <span>支持 OTA 自动更新</span>
                </div>
                <div className='flex items-center gap-2'>
                    <div className='size-2 rounded-full bg-blue-600 dark:bg-blue-400 me-1' />
                  <span>支持 OTA 自动更新</span>
                </div>
                <div className='flex items-center gap-2'>
                    <div className='size-2 rounded-full bg-purple-600 dark:bg-purple-400 me-1' />
                  <span>持续功能迭代</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
