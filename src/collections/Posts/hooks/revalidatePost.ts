import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath, revalidateTag } from 'next/cache'

import type { Post } from '../../../payload-types'
import { invalidatePostCards } from '@/hooks/revalidatePostCards'

export const revalidatePost: CollectionAfterChangeHook<Post> = ({
  doc,
  operation,
  previousDoc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    // The admin create view inserts this empty draft while the document server
    // component is still rendering. Next.js throws if revalidateTag runs there,
    // and the document view swallows that error, so the form never appears.
    // A draft that has never been published is not in the public cache.
    if (operation !== 'create' || doc._status === 'published') {
      invalidatePostCards()
    }
    if (doc._status === 'published') {
      const path = `/posts/${doc.slug}`

      payload.logger.info(`Revalidating post at path: ${path}`)

      revalidatePath(path)
      revalidateTag('posts-sitemap', 'max')
    }

    // If the post was previously published, we need to revalidate the old path
    if (
      previousDoc._status === 'published' &&
      (doc._status !== 'published' || previousDoc.slug !== doc.slug)
    ) {
      const oldPath = `/posts/${previousDoc.slug}`

      payload.logger.info(`Revalidating old post at path: ${oldPath}`)

      revalidatePath(oldPath)
      revalidateTag('posts-sitemap', 'max')
    }
  }
  return doc
}

export const revalidateDelete: CollectionAfterDeleteHook<Post> = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) {
    invalidatePostCards()
    const path = `/posts/${doc?.slug}`

    revalidatePath(path)
    revalidateTag('posts-sitemap', 'max')
  }

  return doc
}
