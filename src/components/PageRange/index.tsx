import { copy } from '@/lib/site'

export function PageRange({
  className,
  currentPage = 1,
  limit = 12,
  totalDocs = 0,
}: {
  className?: string
  collection?: 'posts'
  collectionLabels?: { plural?: string; singular?: string }
  currentPage?: number
  limit?: number
  totalDocs?: number
}) {
  if (!totalDocs) return null
  const first = Math.min((currentPage - 1) * limit + 1, totalDocs)
  const last = Math.min(currentPage * limit, totalDocs)
  const format = new Intl.NumberFormat('fa')
  return (
    <p className={className}>
      {copy.resultCount
        .replace('{first}', format.format(first))
        .replace('{last}', format.format(last))
        .replace('{total}', format.format(totalDocs))}
    </p>
  )
}
