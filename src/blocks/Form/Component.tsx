import { Action } from '@/components/site/Glass'
import RichText from '@/components/RichText'
import { copy } from '@/lib/site'
import type { Page } from '@/payload-types'

type Props = Extract<Page['layout'][number], { blockType: 'formBlock' }>

export function FormBlock({ enableIntro, introContent }: Props) {
  // Existing template form blocks lead to the supported, validated public inquiry.
  return (
    <div className="site-reading site-glass">
      {enableIntro && introContent && <RichText data={introContent} enableGutter={false} />}
      <Action href="/contact#inquiry" primary>{copy.inquiry}</Action>
    </div>
  )
}
