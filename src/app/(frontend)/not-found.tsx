import { Action, Heading } from '@/components/site/Glass'
import { copy } from '@/lib/site'

export default function NotFound() {
  return (
    <div className="site-wrap site-page">
      <div className="site-reading site-glass">
        <Heading title={copy.notFound} description={copy.notFoundDescription} eyebrow="۴۰۴" />
        <Action href="/" primary>
          {copy.backHome}
        </Action>
      </div>
    </div>
  )
}
