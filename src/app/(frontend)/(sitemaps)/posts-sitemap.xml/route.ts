import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { journalListingPageCount } from '@/utilities/journalPages'
import { site } from '@/utilities/site'

const getPostsSitemap = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const SITE_URL = site.url

    const results = await payload.find({
      collection: 'posts',
      overrideAccess: false,
      draft: false,
      depth: 0,
      limit: 1000,
      pagination: false,
      where: {
        and: [{ _status: { equals: 'published' } }, { 'meta.noindex': { not_equals: true } }],
      },
      select: {
        slug: true,
        updatedAt: true,
      },
    })

    const posts = results.docs?.filter((post) => Boolean(post?.slug)) || []
    const sitemap: { loc: string; lastmod?: string }[] = posts.map((post) => ({
      loc: `${SITE_URL}/posts/${post.slug}`,
      lastmod: post.updatedAt,
    }))
    const pageCount = journalListingPageCount(posts.length)
    for (let page = 2; page <= pageCount; page += 1) {
      sitemap.push({ loc: `${SITE_URL}/posts/page/${page}` })
    }

    return sitemap
  },
  ['posts-sitemap-v3', site.url],
  {
    tags: ['posts-sitemap'],
    // Standalone CMS scripts skip Next.js cache invalidation.
    revalidate: 300,
  },
)

export async function GET() {
  const sitemap = await getPostsSitemap()

  return getServerSideSitemap(sitemap)
}
