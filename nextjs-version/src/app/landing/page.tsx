import type { Metadata } from 'next'
import { StaticRedirect } from '@/components/static-redirect'

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
  robots: {
    index: false,
    follow: true,
  },
}

export default function LandingRedirectPage() {
  return <StaticRedirect to="/" label="首页" />
}
