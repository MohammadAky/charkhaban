import type React from 'react'
import type { Page, Post } from '@/payload-types'

import { getCachedDocument } from '@/utilities/getDocument'
import { getCachedRedirects } from '@/utilities/getRedirects'
import { notFound, redirect } from 'next/navigation'

interface Props {
  disableNotFound?: boolean
  url: string
}

/* This component helps us with SSR based dynamic redirects */
export const PayloadRedirects: React.FC<Props> = async ({ disableNotFound, url }) => {
  const redirects = await getCachedRedirects()()

  const redirectItem = redirects.find((redirect) => redirect.from === url)

  if (redirectItem) {
    if (redirectItem.to?.url) {
      redirect(redirectItem.to.url)
    }

    const reference = redirectItem.to?.reference
    if (reference) {
      const id = typeof reference.value === 'object' && reference.value !== null
        ? reference.value.id
        : reference.value
      if (id !== null && id !== undefined) {
        const document = (await getCachedDocument(reference.relationTo, id)()) as Page | Post | undefined
        if (document?.slug) {
          const prefix = reference.relationTo === 'pages' ? '' : '/posts'
          const path = document.slug === 'home' && reference.relationTo === 'pages'
            ? '/'
            : `${prefix}/${document.slug}`
          if (path !== url) redirect(path)
        }
      }
    }

  }

  if (disableNotFound) return null

  notFound()
}
