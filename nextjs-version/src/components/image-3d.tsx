"use client"

import Image from 'next/image'
import { cn } from "@/lib/utils"

interface Image3DProps {
  lightSrc: string
  darkSrc: string
  alt: string
  className?: string
  direction?: "left" | "right"
}

export function Image3D({
  lightSrc,
  darkSrc,
  alt,
  className,
  direction = "left"
}: Image3DProps) {
  const isRight = direction === "right"

  return (
    <div className={cn("group relative w-full max-w-[540px] mx-auto", className)}>
      {/* Subtle ambient glow */}
      <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-primary/15 via-primary/5 to-transparent opacity-60 blur-2xl transition-opacity duration-500 group-hover:opacity-90" />

      {/* Outer framed shell */}
      <div
        className={cn(
          "relative rounded-2xl border border-border/80 bg-muted/50 p-2 sm:p-2.5 shadow-xl shadow-foreground/5 backdrop-blur-sm transition-all duration-500 ease-out group-hover:-translate-y-1.5 group-hover:shadow-2xl",
          isRight ? "group-hover:rotate-[0.6deg]" : "group-hover:-rotate-[0.6deg]"
        )}
      >
        <div className="relative overflow-hidden rounded-xl border border-border/60 bg-card">
          {/* Subtle hover shimmer */}
          <div
            className={cn(
              "pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12 transition-transform duration-1000 ease-out",
              isRight
                ? "translate-x-full group-hover:-translate-x-full"
                : "-translate-x-full group-hover:translate-x-full"
            )}
          />

          <Image
            src={lightSrc}
            alt={`${alt}（亮色模式）`}
            width={765}
            height={681}
            className="block w-full h-auto dark:hidden"
            loading="lazy"
          />

          <Image
            src={darkSrc}
            alt={`${alt}（暗色模式）`}
            width={765}
            height={681}
            className="hidden w-full h-auto dark:block"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  )
}
