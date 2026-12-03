import type { NextConfig } from 'next'

export const redirects: NextConfig['redirects'] = async () => {
  const internetExplorerRedirect = {
    destination: '/ie-incompatible.html',
    has: [
      {
        type: 'header' as const,
        key: 'user-agent',
        value: '(.*Trident.*)', // all ie browsers
      },
    ],
    permanent: false,
    source: '/:path((?!ie-incompatible.html$).*)', // all pages except the incompatibility page
  }

  return [
    {
      source: '/sitemap-0.xml',
      destination: '/sitemap.xml',
      permanent: true,
    },
    {
      source: '/terms',
      destination: '/terms-and-conditions',
      permanent: true,
    },
    {
      source: '/posts/matsato-osuren-review',
      destination: '/posts/matsato-osuren-knife-review',
      permanent: true,
    },
    {
      source: '/posts/start-affiliate-marketing-for-beginners',
      destination: '/posts',
      permanent: true,
    },
    internetExplorerRedirect,
  ]
}
