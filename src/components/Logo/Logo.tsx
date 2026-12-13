import clsx from 'clsx'
import Image from 'next/image'
import { getDictionary } from '@/lib/i18n'

const labels = getDictionary('fa')

export function Logo({ className, loading, priority }: {
  className?: string
  loading?: 'lazy' | 'eager'
  priority?: 'auto' | 'high' | 'low'
}) {
  return <span className={clsx('site-brand', className)}>
    <Image src="/brand/logo.png" width={48} height={48} sizes="48px" alt="" loading={loading} fetchPriority={priority} />
    <span><strong>{labels.brandName}</strong><small lang="en" dir="ltr">CHARKHABAN</small></span>
  </span>
}
