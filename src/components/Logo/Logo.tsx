import clsx from 'clsx'
import React from 'react'

interface Props {
  className?: string
  loading?: 'lazy' | 'eager'
  priority?: 'auto' | 'high' | 'low'
}

export const Logo = ({ className }: Props) => (
  <span className={clsx('flex items-center gap-2 font-bold text-xl text-brand', className)}>
    <span aria-hidden className="inline-block h-3 w-3 rounded-full bg-brand" />
    CHARKHABAN
  </span>
)
