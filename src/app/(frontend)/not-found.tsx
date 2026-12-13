import { ActionLink, PageIntro } from '@/components/site/Primitives'
import { getDictionary } from '@/lib/i18n'

const labels = getDictionary('fa')

export default function NotFound() {
  return <PageIntro eyebrow="404" title={labels.notFound} description={labels.notFoundDescription} trail={[]}>
    <div className="site-actions"><ActionLink href="/">{labels.backHome}</ActionLink></div>
  </PageIntro>
}
