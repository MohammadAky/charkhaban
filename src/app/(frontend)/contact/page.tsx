import { ClipboardList, Clock, Mail, MapPin, Phone } from 'lucide-react'
import { InquiryForm } from '@/components/site/InquiryForm'
import { PageIntro } from '@/components/site/Primitives'
import { pageMetadata } from '@/components/site/seo'
import { getDictionary } from '@/lib/i18n'
import { getProducts, getSiteSettings } from '@/lib/queries/catalog'

const labels = getDictionary('fa')
const path = '/contact'
type Props = { searchParams: Promise<{ product?: string | string[]; request?: string | string[] }> }

export default async function ContactPage({ searchParams }: Props) {
  const [settings, products, params] = await Promise.all([getSiteSettings(), getProducts(), searchParams])
  const requestedProduct = typeof params.product === 'string' ? Number(params.product) : undefined
  const selectedProduct = products.find(({ id }) => id === requestedProduct)?.id
  const requestingCatalogue = params.request === 'catalogue'
  const fields = [
    { icon: Phone, label: labels.phone, value: settings.phone, href: settings.phone && `tel:${settings.phone}` },
    { icon: Mail, label: labels.email, value: settings.email, href: settings.email && `mailto:${settings.email}` },
    { icon: MapPin, label: labels.address, value: settings.address },
    { icon: Clock, label: labels.businessHours, value: settings.businessHours },
  ].filter(({ value }) => !!value)
  return <>
    <PageIntro title={labels.contactTitle} description={labels.contactDescription} trail={[{ name: labels.contact, path }]} settings={settings} />
    <div className="site-container site-section site-contact-grid">
      <section id="inquiry" className="site-inquiry-form" aria-labelledby="inquiry-title">
        <h2 id="inquiry-title">{requestingCatalogue ? labels.requestCatalogue : labels.inquiry}</h2>
        {requestingCatalogue && <p>{labels.cataloguePending}</p>}
        <InquiryForm
          products={products.map(({ id, title }) => ({ id, title }))}
          selectedProduct={selectedProduct}
          message={requestingCatalogue ? labels.catalogueInquiryMessage : undefined}
          labels={labels.inquiryForm}
        />
      </section>
      <aside className="site-contact-aside">
        <div className="site-service-card">
          <span className="site-icon"><ClipboardList size={23} strokeWidth={1.6} aria-hidden /></span>
          <h3>{labels.inquiryGuideTitle}</h3>
          <p>{labels.inquiryGuide}</p>
        </div>
        {!!fields.length && <address className="site-contact-address">
          <h2>{labels.contactInfo}</h2>
          <dl>{fields.map(({ icon: Icon, label, value, href }) =>
            <div key={label}>
              <Icon size={18} aria-hidden />
              <div><dt>{label}</dt><dd>{href ? <a dir="ltr" href={href}>{value}</a> : value}</dd></div>
            </div>
          )}</dl>
        </address>}
      </aside>
    </div>
  </>
}

export async function generateMetadata() {
  return pageMetadata({ title: labels.contactTitle, description: labels.contactDescription, path, settings: await getSiteSettings() })
}
