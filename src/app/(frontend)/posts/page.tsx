import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { JournalListing } from './JournalListing'
import { journalListingMetadata } from '@/utilities/journalPages'

type Args = { searchParams: Promise<{ category?: string; topic?: string; page?: string }> }

function pageNumber(page?: string) {
  if (!page) return 1
  if (!/^\d+$/.test(page) || !Number.isSafeInteger(Number(page)) || Number(page) < 1) return null
  return Number(page)
}

export default async function Page({ searchParams }: Args) {
  const params = await searchParams
  const category = params.category || ''
  const topic = params.topic || ''
  const currentPage = pageNumber(params.page)
  if (currentPage === null) notFound()
  // The indexable archive uses /posts/page/2. Filtered views stay on the query URL and are noindex.
  if (!category && !topic && params.page) {
    permanentRedirect(currentPage === 1 ? '/posts' : `/posts/page/${currentPage}`)
  }
  return <JournalListing category={category} topic={topic} currentPage={currentPage} />
}

export async function generateMetadata({ searchParams }: Args): Promise<Metadata> {
  const { category = '', topic = '', page } = await searchParams
  const currentPage = pageNumber(page)
  return journalListingMetadata({
    category,
    topic,
    page: currentPage && currentPage > 0 ? currentPage : 1,
  })
}
