import { describe, expect, it, vi } from 'vitest'

import { GET } from '@/app/(frontend)/llms.txt/route'
import { listedPostsWhere } from '@/utilities/listedPosts'
import { renderLlmsTxt } from '@/utilities/llmsTxt'
import { site, siteURL } from '@/utilities/site'

const { find, cache } = vi.hoisted(() => ({
  find: vi.fn(),
  cache: vi.fn((fn: (...args: unknown[]) => unknown) => fn),
}))

vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))
vi.mock('next/cache', () => ({ unstable_cache: cache }))

describe('llms.txt', () => {
  it('describes the site and links published guides without inventing missing ones', () => {
    const text = renderLlmsTxt([
      {
        title: 'Pianoforall for Beginners: Cost, Format & Fit',
        slug: 'pianoforall-adult-beginners-guide',
        description: 'Considering Pianoforall? Compare its course, format, and limitations.',
      },
      {
        title: 'Matsato Osuren Knife Review',
        slug: 'matsato-osuren-knife-review',
        description: 'What to check before buying the knife.',
      },
      {
        title: 'Quietum Plus review',
        slug: 'quietum-plus-review',
        description: 'A published review outside the featured guides.',
      },
      { title: '   ', slug: 'blank-title', description: 'skip' },
    ])

    expect(text.startsWith(`# ${site.name}\n`)).toBe(true)
    expect(text).toContain(
      '> ShopperCove publishes independent, research-based reviews and buying guides',
    )
    expect(text).toContain('affiliate links')
    expect(text).toContain('before they buy')
    expect(text).toContain(`Base URL: ${site.url}/`)
    expect(text).toContain(siteURL('/'))
    expect(text).toContain(siteURL('/about'))
    expect(text).toContain(siteURL('/posts'))

    const guides = text.split('## Guides')[1]?.split('## Optional')[0] || ''
    expect(guides.indexOf('/posts/matsato-osuren-knife-review')).toBeGreaterThan(-1)
    expect(guides.indexOf('/posts/matsato-osuren-knife-review')).toBeLessThan(
      guides.indexOf('/posts/pianoforall-adult-beginners-guide'),
    )
    expect(guides).not.toContain('4-foot-farm-blueprint-guide')
    expect(guides).not.toContain('quietum-plus-review')
    expect(text).toContain(`- [Quietum Plus review](${siteURL('/posts/quietum-plus-review')})`)
    expect(text).not.toContain('blank-title')
    expect(text.endsWith('\n')).toBe(true)
  })

  it('loads published posts that are not marked noindex', async () => {
    find.mockResolvedValueOnce({
      docs: [
        {
          title: 'Plan three plant-based dinners',
          slug: 'plan-three-plant-based-dinners',
          meta: { description: 'Build a small dinner plan.' },
        },
        { title: 'Missing slug' },
      ],
    })

    const response = await GET()
    const text = await response.text()

    expect(response.status).toBe(200)
    expect(response.headers.get('Content-Type')).toBe('text/plain; charset=utf-8')
    expect(text).toContain(siteURL('/posts/plan-three-plant-based-dinners'))
    expect(text).toContain('Build a small dinner plan.')
    expect(text).not.toContain('Missing slug')
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        collection: 'posts',
        draft: false,
        overrideAccess: false,
        sort: '-publishedAt',
        where: listedPostsWhere,
      }),
    )
    expect(cache).toHaveBeenCalledWith(expect.any(Function), ['llms-txt-v1', site.url], {
      tags: ['posts-sitemap'],
      revalidate: 300,
    })
  })
})
