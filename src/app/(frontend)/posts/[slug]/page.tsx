import type { Metadata } from 'next'

import { PayloadRedirects, redirectToStoredTarget } from '@/components/PayloadRedirects'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import React, { cache } from 'react'
import { ArticleBody } from '@/components/Editorial/ArticleBody'
import { hasAffiliateLink, OfferCTA, ReviewSummary } from '@/components/Editorial/OfferCTA'
import { OfferSidebar } from '@/components/Editorial/OfferSidebar'
import { JsonLd } from '@/components/JsonLd'
import { PostCard } from '@/components/Editorial/PostCard'

import type { Post } from '@/payload-types'
import Link from 'next/link'
import { articleDetails } from '@/utilities/article'
import { postStructuredData } from '@/utilities/structuredData'
import { isPubliclyListedPost } from '@/utilities/listedPosts'
import { relatedCategoryIDs } from '@/utilities/relatedReviews'
import { siteURL } from '@/utilities/site'

import { PostHero } from '@/heros/PostHero'
import { generateMeta } from '@/utilities/generateMeta'
import PageClient from './page.client'
import { LivePreviewListener } from '@/components/LivePreviewListener'

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const posts = await payload.find({
    collection: 'posts',
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: {
      slug: true,
    },
  })

  const params = posts.docs.map(({ slug }) => {
    return { slug }
  })

  return params
}

type Args = {
  params: Promise<{
    slug?: string
  }>
}

export default async function Post({ params: paramsPromise }: Args) {
  const { isEnabled: draft } = await draftMode()
  const { slug = '' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const url = '/posts/' + decodedSlug
  const post = await queryPostBySlug({ slug: decodedSlug })

  if (!post) {
    await redirectToStoredTarget(url)
    notFound()
  }

  const { headings } = articleDetails(post.content)
  const canonical = siteURL(url)
  const review = post.review
  const showOfferSidebar = hasAffiliateLink(review)
  const related = await queryRelatedReviews(post)
  return (
    <article className="py-10 sm:py-14">
      <PageClient />
      <PayloadRedirects disableNotFound url={url} />
      {draft && <LivePreviewListener />}
      {!draft && <JsonLd data={postStructuredData(post, canonical)} />}
      <PostHero post={post} />
      <div
        className={`container mt-12 grid items-start gap-10 lg:justify-center ${showOfferSidebar ? 'lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-8 xl:grid-cols-[180px_minmax(0,1fr)_280px]' : 'lg:grid-cols-[220px_minmax(0,740px)] lg:gap-14'}`}
      >
        <aside
          className={
            showOfferSidebar
              ? 'lg:col-start-1 lg:row-start-1 xl:sticky xl:top-28'
              : 'lg:sticky lg:top-28'
          }
        >
          {!!headings.length && (
            <>
              <details
                className={`border-y border-[#deded3] py-4 ${showOfferSidebar ? 'xl:hidden' : 'lg:hidden'}`}
              >
                <summary className="cursor-pointer text-sm font-medium">Jump to a section</summary>
                <nav aria-label="In this article" className="mt-4">
                  <ol className="space-y-3">
                    {headings.map((h) => (
                      <li key={h.id} className={h.tag === 'h3' ? 'pl-3' : ''}>
                        <a href={`#${h.id}`} className="block py-1 text-sm text-[#626b60]">
                          {h.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              </details>
              <nav
                aria-label="In this article"
                className={`hidden border-y border-[#deded3] py-5 ${showOfferSidebar ? 'xl:block' : 'lg:block'}`}
              >
                <h2 className="eyebrow mb-4">In this article</h2>
                <ol className="space-y-3">
                  {headings.map((h) => (
                    <li key={h.id} className={h.tag === 'h3' ? 'pl-3' : ''}>
                      <a
                        href={`#${h.id}`}
                        className="text-xs leading-5 text-[#626b60] hover:text-[#233d32]"
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </>
          )}
          <p className="mt-5 text-xs leading-6 text-[#626b60]">
            Some links may earn us a commission at no additional cost to you.{' '}
            <Link href="/affiliate-disclosure" className="underline underline-offset-4">
              Read our disclosure.
            </Link>
          </p>
        </aside>
        <div
          className={`min-w-0 ${showOfferSidebar ? 'lg:col-start-1 lg:row-start-2 xl:col-start-2 xl:row-start-1' : ''}`}
        >
          {review?.basis && (
            <div className="mb-8 border-l-2 border-[#9aa883] pl-5 text-sm leading-7 text-[#626b60]">
              <strong className="text-[#233d32]">About this article. </strong>
              {review.basis}
            </div>
          )}
          <ReviewSummary review={review} />
          <ArticleBody content={post.content} review={review} />
          {!!(review?.advantages?.length || review?.considerations?.length) && (
            <section className="my-10 grid gap-6 sm:grid-cols-2">
              {[
                { title: 'What to like', items: review?.advantages },
                { title: 'What to consider', items: review?.considerations },
              ].map((group) =>
                group.items?.length ? (
                  <div key={group.title} className="border-t border-[#cdd3bf] pt-5">
                    <h2 className="font-editorial text-2xl">{group.title}</h2>
                    <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-7 text-[#626b60]">
                      {group.items.map((item) => (
                        <li key={item.id || item.text}>{item.text}</li>
                      ))}
                    </ul>
                  </div>
                ) : null,
              )}
            </section>
          )}
          <OfferCTA review={review} placement="verdict" />
          {!!review?.sources?.length && (
            <section className="mt-10 border-t border-[#deded3] pt-6">
              <h2 className="eyebrow">Sources & further reading</h2>
              <ul className="mt-4 space-y-3 text-sm">
                {review.sources.map((source) => (
                  <li key={source.id || source.url}>
                    <a
                      href={source.url}
                      rel="noopener noreferrer"
                      target="_blank"
                      className="underline underline-offset-4"
                    >
                      {source.title}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {related.length > 0 && (
            <section
              className="mt-14 border-t border-[#deded3] pt-8"
              aria-labelledby="related-reviews"
            >
              <h2 id="related-reviews" className="font-editorial text-3xl">
                Related reviews
              </h2>
              <div className="mt-6 grid gap-8 md:grid-cols-2">
                {related.map((item) => (
                  <PostCard key={item.id} post={item} />
                ))}
              </div>
            </section>
          )}
        </div>
        <OfferSidebar post={post} />
      </div>
    </article>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { slug = '' } = await paramsPromise
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const post = await queryPostBySlug({ slug: decodedSlug })

  return generateMeta({ doc: post, collection: 'posts' })
}

const queryPostBySlug = cache(async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'posts',
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})

const queryRelatedReviews = cache(async (post: Post) => {
  const categoryIDs = relatedCategoryIDs(post.categories)
  const manual = (post.relatedPosts || []).filter(
    (item): item is Post => typeof item === 'object' && isPubliclyListedPost(item),
  )
  if (!categoryIDs.length) return manual.slice(0, 3)
  const payload = await getPayload({ config: configPromise })
  const result = await payload.find({
    collection: 'posts',
    depth: 1,
    draft: false,
    limit: 6,
    overrideAccess: false,
    pagination: false,
    sort: '-publishedAt',
    where: {
      and: [
        { _status: { equals: 'published' } },
        { id: { not_equals: post.id } },
        { categories: { in: categoryIDs } },
        { 'meta.noindex': { not_equals: true } },
      ],
    },
  })
  const seen = new Set<string>()
  return [...manual, ...result.docs]
    .filter((item) => {
      if (!item.slug || item.id === post.id || seen.has(item.id) || !isPubliclyListedPost(item)) {
        return false
      }
      seen.add(item.id)
      return true
    })
    .slice(0, 3)
})
