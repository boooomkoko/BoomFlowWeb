"use client"

import { useEffect } from "react"

type StaticRedirectProps = {
  to: string
  label: string
}

export function StaticRedirect({ to, label }: StaticRedirectProps) {
  useEffect(() => {
    window.location.replace(to)
  }, [to])

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <p className="text-sm text-muted-foreground">
        正在跳转到 <a className="text-primary underline" href={to}>{label}</a>...
      </p>
    </main>
  )
}
