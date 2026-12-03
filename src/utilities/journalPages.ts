import type { Metadata } from 'next'
import { journalTopics } from '@/utilities/journalTopics'
import { site, siteURL } from '@/utilities/site'

export const JOURNAL_PAGE_SIZE = 12

export function journalPagePath(page: number, filters: { category?: string; topic?: string } = {}) {
  const category = filters.category || ''
  const topic = filters.topic || ''
  if (!category && !topic) return page > 1 ? `/posts/page/${page}` : '/posts'
  const params = new URLSearchParams()
  if (category) params.set('category', category)
  if (topic) params.set('topic', topic)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `/posts?${query}` : '/posts'
}

export function journalListingPageCount(indexablePosts: number) {
  if (indexablePosts < 1) return 0
  return Math.ceil(indexablePosts / JOURNAL_PAGE_SIZE)
}

const legacyCategoryTitles: Record<string, string> = {
  kitchen: 'Kitchen & home',
  'sleep-comfort': 'Sleep & comfort',
  'buying-guides': 'Buying guides',
}

export function journalListingMetadata({
  category = '',
  topic = '',
  page = 1,
}: {
  category?: string
  topic?: string
  page?: number
}): Metadata {
  const selectedTopic = journalTopics.find((item) => item.slug === topic)
  const title = selectedTopic?.title || legacyCategoryTitles[category] || 'The journal'
  const filtered = Boolean(category || topic)
  return {
    title: `${title}${page > 1 ? ` — Page ${page}` : ''} | ShopperCove`,
    description: selectedTopic?.description || site.description,
    alternates: { canonical: siteURL(journalPagePath(page, { category, topic })) },
    ...(filtered ? { robots: { index: false, follow: true } as const } : {}),
  }
}
