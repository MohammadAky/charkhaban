import Image from 'next/image'
import clsx from 'clsx'
import { copy } from '@/lib/site'

export function Logo({
  className,
}: {
  className?: string
  loading?: 'lazy' | 'eager'
  priority?: 'auto' | 'high' | 'low'
}) {
  return (
    <span className={clsx('site-logo', className)}>
      <span className="site-logo-mark">
        <Image src="/brand/logo.png" alt="" fill sizes="38px" />
      </span>
      <span>
        {copy.brandName}
        <small lang="en" dir="ltr">
          CHARKHABAN
        </small>
      </span>
    </span>
  )
}
