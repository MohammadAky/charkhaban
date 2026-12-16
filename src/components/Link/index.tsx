import { Button, type ButtonProps } from '@/components/ui/button'
import { cn } from '@/utilities/ui'
import Link from 'next/link'
import React from 'react'

import type { Page, Post } from '@/payload-types'

type CMSLinkType = {
  ariaCurrent?: 'page' | 'location'
  onClick?: React.MouseEventHandler<HTMLAnchorElement>
  appearance?: 'inline' | ButtonProps['variant']
  children?: React.ReactNode
  className?: string
  label?: string | null
  newTab?: boolean | null
  reference?: {
    relationTo: 'pages' | 'posts'
    value: Page | Post | string | number
  } | null
  size?: ButtonProps['size'] | null
  type?: 'custom' | 'reference' | null
  url?: string | null
}

export function getCMSLinkHref({ type, reference, url }: CMSLinkType) {
  if (type !== 'reference' || typeof reference?.value !== 'object' || !reference.value.slug) return url
  const slug = encodeURIComponent(reference.value.slug)
  return reference.relationTo === 'posts' ? `/posts/${slug}` : slug === 'home' ? '/' : `/${slug}`
}

export const CMSLink: React.FC<CMSLinkType> = (props) => {
  const {
    ariaCurrent,
    onClick,
    appearance = 'inline',
    children,
    className,
    label,
    newTab,
    size: sizeFromProps,
  } = props

  const href = getCMSLinkHref(props)

  if (!href) return null

  const size = appearance === 'link' ? 'clear' : sizeFromProps
  const newTabProps = newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {}

  /* Ensure we don't break any styles set by richText */
  if (appearance === 'inline') {
    return (
      <Link className={cn(className)} href={href} aria-current={ariaCurrent} onClick={onClick} {...newTabProps}>
        {label && label}
        {children && children}
      </Link>
    )
  }

  return (
    <Button asChild className={className} size={size} variant={appearance}>
      <Link className={cn(className)} href={href} aria-current={ariaCurrent} onClick={onClick} {...newTabProps}>
        {label && label}
        {children && children}
      </Link>
    </Button>
  )
}
