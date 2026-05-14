"use client"

import { CircleHelp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'

type FaqItem = {
  value: string
  question: string
  answer: string
}

const faqItems: FaqItem[] = [
  {
    value: 'item-1',
    question: 'BoomFlow 支持哪些 Cadence 软件版本？',
    answer:
      'BoomFlow 支持主流版本的 OrCAD Capture 和 Allegro PCB Editor。具体版本兼容性请查看软件内的版本说明，我会持续更新以支持最新版本。',
  },
  {
    value: 'item-2',
    question: '免费版和专业版有什么区别？',
    answer:
      '免费版包含基础自动化工具，可以满足日常使用需求。专业版解锁全部工具，包括高级计算功能、批量操作支持、自定义工具配置等，并享有优先技术支持和新功能抢先体验。',
  },
  {
    value: 'item-3',
    question: '如何安装和更新 BoomFlow？',
    answer:
      'BoomFlow 是一款桌面应用，下载安装包后即可一键安装。软件支持 OTA 自动更新，有新版本时会自动提示，无需手动下载。',
  },
  {
    value: 'item-4',
    question: 'BoomFlow 是如何与 OrCAD/Allegro 通信的？',
    answer:
      'BoomFlow 通过本地 Bridge 与运行中的 OrCAD Capture 和 Allegro 实例进行实时通信，无需额外配置，启动软件后自动连接。',
  },
  {
    value: 'item-5',
    question: '可以请求开发新工具吗？',
    answer:
      '当然可以！我非常欢迎用户反馈和建议。你可以通过 GitHub Issues 或联系我提出功能需求，我会根据用户需求优先级安排开发计划。',
  },
  {
    value: 'item-6',
    question: '专业版支持退款吗？',
    answer:
      '我提供试用期，建议在订阅前先充分体验免费版功能。如有特殊情况，请联系我协商解决。',
  },
]

const FaqSection = () => {
  return (
    <section id="faq" className="py-24 sm:py-32">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center mb-16">
          <Badge variant="outline" className="mb-4">常见问题</Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            常见问题
          </h2>
          <p className="text-lg text-muted-foreground">
            关于 BoomFlow 的安装、使用和订阅，这里有你需要的答案。还有疑问？欢迎联系我！
          </p>
        </div>

        {/* FAQ Content */}
        <div className="max-w-4xl mx-auto">
          <div className='bg-transparent'>
            <div className='p-0'>
              <Accordion type='single' collapsible className='space-y-5'>
                {faqItems.map(item => (
                  <AccordionItem key={item.value} value={item.value} className='rounded-md !border bg-transparent'>
                    <AccordionTrigger className='cursor-pointer items-center gap-4 rounded-none bg-transparent py-2 ps-3 pe-4 hover:no-underline data-[state=open]:border-b'>
                      <div className='flex items-center gap-4'>
                        <div className='bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-full'>
                          <CircleHelp className='size-5' />
                        </div>
                        <span className='text-start font-semibold'>{item.question}</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className='p-4 bg-transparent'>{item.answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>

          {/* Contact Support CTA */}
          <div className="text-center mt-12">
            <p className="text-muted-foreground mb-4">
              还有疑问？欢迎联系我。
            </p>
            <Button className='cursor-pointer' asChild>
              <a href="#contact">
                联系我
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export { FaqSection }
