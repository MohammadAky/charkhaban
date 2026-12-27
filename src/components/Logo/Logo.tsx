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
        <Image src="/brand/logo-transparent.png" alt="" fill sizes="(max-width: 700px) 46px, 58px" />
      </span>
      <span>{copy.brandName}</span>
    </span>
  )
}
