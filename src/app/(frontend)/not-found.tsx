import { getDictionary } from '@/lib/i18n'
import Link from 'next/link'
import React from 'react'

import { Button } from '@/components/ui/button'

export default function NotFound() {
  const dictionary = getDictionary('fa')
  return (
    <div className="container py-28">
      <div className="prose max-w-none">
        <h1 style={{ marginBottom: 0 }}>404</h1>
        <p className="mb-4">{dictionary.notFound}</p>
      </div>
      <Button asChild variant="default">
        <Link href="/">{dictionary.backHome}</Link>
      </Button>
    </div>
  )
}
