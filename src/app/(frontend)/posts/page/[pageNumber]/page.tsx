import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { JournalListing } from '../../JournalListing'
import { journalListingMetadata } from '@/utilities/journalPages'

type Args = { params: Promise<{ pageNumber: string }> }

function pageNumber(value: string) {
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value) < 1) return null
  return Number(value)
}

export default async function Page({ params }: Args) {
  const { pageNumber: raw } = await params
  const currentPage = pageNumber(raw)
  if (currentPage === null) notFound()
  if (currentPage === 1) permanentRedirect('/posts')
  return <JournalListing category="" topic="" currentPage={currentPage} />
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { pageNumber: raw } = await params
  const currentPage = pageNumber(raw) || 1
  return journalListingMetadata({ page: currentPage })
}
