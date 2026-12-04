const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blogs.shoppercove.com').replace(
  /\/$/,
  '',
)

// A specific user-agent group replaces `*`, so every named crawler repeats the
// same public allow and the same /admin, /api, and /next disallow.
const crawl = {
  allow: '/',
  disallow: ['/admin', '/api/', '/next/'],
}

const userAgents = [
  '*',
  'Googlebot',
  'Bingbot',
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'PerplexityBot',
  'Google-Extended',
  'Applebot-Extended',
]

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: SITE_URL,
  generateRobotsTxt: true,
  // The live sitemaps own all URL entries and their modification dates.
  exclude: ['*'],
  robotsTxtOptions: {
    policies: userAgents.map((userAgent) => ({ userAgent, ...crawl })),
    additionalSitemaps: [`${SITE_URL}/pages-sitemap.xml`, `${SITE_URL}/posts-sitemap.xml`],
  },
}
