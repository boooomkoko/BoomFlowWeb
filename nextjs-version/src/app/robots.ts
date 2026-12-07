import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo'

export const dynamic = 'force-static'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/dashboard/',
          '/dashboard-2/',
          '/mail/',
          '/tasks/',
          '/chat/',
          '/calendar/',
          '/users/',
          '/faqs/',
          '/pricing/',
          '/settings/',
          '/sign-in/',
          '/sign-in-2/',
          '/sign-in-3/',
          '/sign-up/',
          '/sign-up-2/',
          '/sign-up-3/',
          '/forgot-password/',
          '/forgot-password-2/',
          '/forgot-password-3/',
          '/errors/',
          '/home/',
          '/landing/',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
