"use client"

import { CircleHelp, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { GITHUB_ISSUES_URL } from '@/lib/github-release'
import { FAQ_ITEMS } from '@/lib/seo'

const FaqSection = () => {
  return (
    <section id="faq" className="py-20 sm:py-28">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-2xl text-center mb-14">
          <Badge variant="outline" className="mb-4 rounded-full px-3.5 py-1">
            常见问题
          </Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl mb-4">
            常见问题解答
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            关于 BoomFlow 的开源协议、环境依赖、安全隐私与更新方式，这里都有清晰解答。
          </p>
        </div>

        {/* FAQ Content */}
        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible defaultValue="item-1" className="space-y-3.5">
            {FAQ_ITEMS.map((item) => (
              <AccordionItem
                key={item.value}
                value={item.value}
                className="rounded-xl !border border-border/70 bg-card/60 px-1 transition-colors data-[state=open]:bg-card data-[state=open]:shadow-xs"
              >
                <AccordionTrigger className="cursor-pointer items-center gap-4 rounded-none bg-transparent py-4 px-4 hover:no-underline">
                  <div className="flex items-center gap-3.5">
                    <div className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-lg">
                      <CircleHelp className="size-4.5" />
                    </div>
                    <span className="text-start font-semibold text-sm sm:text-base">{item.question}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent forceMount className="px-4 pb-4 pt-1 text-sm text-muted-foreground leading-relaxed pl-[3.75rem]">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          {/* Bottom Support CTA */}
          <div className="text-center mt-12 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button className="cursor-pointer gap-1.5" asChild>
              <a href={GITHUB_ISSUES_URL} target="_blank" rel="noopener noreferrer">
                <span>在 GitHub 提交 Issue</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Button>
            <Button variant="outline" className="cursor-pointer" asChild>
              <a href="#contact">加入交流群咨询</a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export { FaqSection }
