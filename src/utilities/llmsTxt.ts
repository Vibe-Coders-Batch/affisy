import { site, siteURL } from '@/utilities/site'

/**
 * Published slugs for the guides called out in /llms.txt.
 * The live routes are these slugs; shorter paths such as /posts/pianoforall are not pages.
 */
export const featuredGuideSlugs = [
  'matsato-osuren-knife-review',
  '4-foot-farm-blueprint-guide',
  'brain-training-for-dogs-review',
  'complete-plant-based-cookbook-review',
  'one-chefs-knife-or-knife-set',
  'pianoforall-adult-beginners-guide',
  'small-woodworking-shop-setup',
  'plan-three-plant-based-dinners',
] as const

export type LlmsPost = {
  title: string
  slug: string
  description?: string | null
}

function plain(value?: string | null) {
  return value?.replace(/\s+/g, ' ').replace(/[[\]]/g, '').trim() || ''
}

function link(title: string, path: string, note?: string | null) {
  const label = plain(title)
  const detail = plain(note)
  const url = siteURL(path)
  return detail ? `- [${label}](${url}): ${detail}` : `- [${label}](${url})`
}

export function renderLlmsTxt(posts: LlmsPost[]) {
  const published = new Map<string, LlmsPost>()
  for (const post of posts) {
    if (!post.slug || !plain(post.title)) continue
    published.set(post.slug, post)
  }

  const featured = featuredGuideSlugs.flatMap((slug) => {
    const post = published.get(slug)
    return post ? [post] : []
  })
  const featuredSlugs = new Set(featured.map((post) => post.slug))
  const rest = posts.filter(
    (post) => post.slug && plain(post.title) && !featuredSlugs.has(post.slug),
  )

  const lines = [
    `# ${site.name}`,
    '',
    '> ShopperCove publishes independent, research-based reviews and buying guides for products sold online, including hobby and self-improvement digital products such as cooking and knives, woodworking, gardening and farming, music lessons, and dog training. Many articles contain affiliate links. It is written for readers who want a closer look at a course, plan, or product before they buy.',
    '',
    `Base URL: ${site.url}/`,
    '',
    'Unless a review says otherwise, articles are based on publicly available seller information rather than hands-on testing. Affiliate commissions do not decide the conclusion of an article.',
    '',
    '## Key pages',
    '',
    link(
      'Home',
      '/',
      'Practical guides and considered reviews for home, hobbies, pets, wellbeing, and creative life.',
    ),
    link(
      'About',
      '/about',
      'What ShopperCove is, how articles are researched, and how affiliate links work.',
    ),
    link('The journal', '/posts', 'Published reviews and guides.'),
  ]

  if (featured.length) {
    lines.push(
      '',
      '## Guides',
      '',
      'Buying guides on cooking and knives, gardening, dog training, music lessons, and woodworking.',
      '',
      ...featured.map((post) => link(post.title, `/posts/${post.slug}`, post.description)),
    )
  }

  if (rest.length) {
    lines.push(
      '',
      '## Optional',
      '',
      'Other published reviews and guides. Skip this section when a shorter overview is enough.',
      '',
      ...rest.map((post) => link(post.title, `/posts/${post.slug}`, post.description)),
    )
  }

  return `${lines.join('\n')}\n`
}
