import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import { listedPostsWhere } from '@/utilities/listedPosts'
import { renderLlmsTxt, type LlmsPost } from '@/utilities/llmsTxt'
import { site } from '@/utilities/site'

const getLlmsPosts = unstable_cache(
  async (): Promise<LlmsPost[]> => {
    const payload = await getPayload({ config })
    const results = await payload.find({
      collection: 'posts',
      overrideAccess: false,
      draft: false,
      depth: 0,
      limit: 1000,
      pagination: false,
      sort: '-publishedAt',
      where: listedPostsWhere,
      select: {
        title: true,
        slug: true,
        meta: true,
      },
    })

    return (results.docs || [])
      .filter((post) => Boolean(post.slug && post.title))
      .map((post) => ({
        title: post.title,
        slug: post.slug,
        description: post.meta?.description,
      }))
  },
  ['llms-txt-v1', site.url],
  {
    tags: ['posts-sitemap'],
    // Standalone CMS scripts skip Next.js cache invalidation.
    revalidate: 300,
  },
)

export async function GET() {
  const body = renderLlmsTxt(await getLlmsPosts())

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}
