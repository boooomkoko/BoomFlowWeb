import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-4xl font-bold">404</h1>
        <p className="text-muted-foreground mt-2">页面未找到</p>
        <Button asChild className="mt-4">
          <Link href="/">返回 BoomFlow 首页</Link>
        </Button>
      </div>
    </div>
  )
}
