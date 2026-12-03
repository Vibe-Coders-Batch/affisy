import type { Where } from 'payload'

/**
 * Published posts that may appear in public listings, related links, and the sitemap.
 * `not_equals: true` also matches posts where the checkbox was never set.
 */
export const listedPostsWhere: Where = {
  and: [{ _status: { equals: 'published' } }, { 'meta.noindex': { not_equals: true } }],
}

export function isPubliclyListedPost(post: {
  _status?: string | null
  meta?: { noindex?: boolean | null } | null
}) {
  return post._status !== 'draft' && post.meta?.noindex !== true
}
