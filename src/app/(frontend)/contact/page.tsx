import { InquiryForm } from '@/components/site/InquiryForm'
import { Breadcrumbs, Heading } from '@/components/site/Glass'
import { getProducts } from '@/lib/queries/catalog'
import { getCachedGlobal } from '@/lib/queries/globals'
import { copy } from '@/lib/site'
import { generateMeta } from '@/utilities/generateMeta'

type Props = { searchParams: Promise<{ product?: string | string[]; inquiry?: string | string[]; request?: string | string[] }> }

export function generateMetadata() {
  return generateMeta({
    doc: { title: copy.contact, excerpt: copy.contactDescription },
    path: '/contact',
  })
}

export default async function Contact({ searchParams }: Props) {
  const [{ product, inquiry, request }, settings, products] = await Promise.all([
    searchParams,
    getCachedGlobal('site-settings')(),
    getProducts(),
  ])
  const selected =
    typeof product === 'string' ? products.find(({ slug, id }) => slug === product || String(id) === product) : null
  const inquiryResult = inquiry === 'success' || inquiry === 'invalid' || inquiry === 'rateLimited' || inquiry === 'unavailable'
    ? inquiry : undefined
  const requestingCatalogue = request === 'catalogue'
  const subject = selected ? `${copy.inquiry} – ${selected.title}` : copy.inquiry
  const email =
    settings.email && /^[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(settings.email) ? settings.email : null
  const phone = settings.phone
    ?.replace(/[^+0-9۰-۹٠-٩]/g, '')
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632))

  return (
    <div className="site-wrap site-page">
      <Breadcrumbs trail={[{ title: copy.contact }]} />
      <Heading title={copy.contactTitle} description={copy.directContactDescription} />
      <div className="site-card-grid">
        <section className="site-reading site-glass">
          <Heading title={copy.contactInfo} level="h2" />
          {email && (
            <p>
              {copy.email} ·{' '}
              <a href={`mailto:${email}?subject=${encodeURIComponent(subject)}`}>
                <bdi>{email}</bdi>
              </a>
            </p>
          )}
          {phone && (
            <p>
              {copy.phone} ·{' '}
              <a href={`tel:${phone}`}>
                <bdi>{settings.phone}</bdi>
              </a>
            </p>
          )}
          {settings.address && (
            <p>
              {copy.address} · {settings.address}
            </p>
          )}
          {settings.businessHours && (
            <p>
              {copy.businessHours} · {settings.businessHours}
            </p>
          )}
          {!email && !phone && !settings.address && <p>{copy.contactPending}</p>}
        </section>
        <section className="site-reading site-glass">
          <Heading title={requestingCatalogue ? copy.requestCatalogue : copy.inquiryGuideTitle} level="h2" />
          {selected && (
            <p>
              {copy.categoryProduct} · <strong>{selected.title}</strong>
            </p>
          )}
          <p>{requestingCatalogue ? copy.cataloguePending : copy.inquiryGuide}</p>
          <div id="inquiry">
            <InquiryForm
              key={`${inquiryResult ?? ''}:${selected?.id ?? ''}:${requestingCatalogue}`}
              products={products.map(({ id, title }) => ({ id, title }))}
              selectedProduct={selected?.id}
              message={requestingCatalogue ? copy.catalogueInquiryMessage : undefined}
              labels={copy.inquiryForm}
              initialResult={inquiryResult}
            />
          </div>
        </section>
      </div>
    </div>
  )
}
