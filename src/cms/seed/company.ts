import { existsSync } from 'node:fs'
import path from 'node:path'
import type { CollectionSlug, Payload, RequiredDataFromCollectionSlug } from 'payload'
import { equipmentCategories, equipmentContent } from './equipment-content'

const context = { disableRevalidate: true }
const locale = 'fa' as const

type RichTextSection = string | { heading: string; tag: 'h2' | 'h3' }

const richText = (...sections: RichTextSection[]) => ({
  root: {
    type: 'root', version: 1, direction: 'rtl' as const, format: '' as const, indent: 0,
    children: sections.map((section) => {
      const isParagraph = typeof section === 'string'
      return {
        type: isParagraph ? 'paragraph' : 'heading',
        ...(isParagraph ? {} : { tag: section.tag }),
        version: 1, direction: 'rtl', format: '', indent: 0,
        children: [{
          type: 'text', version: 1, detail: 0, format: 0, mode: 'normal', style: '',
          text: isParagraph ? section : section.heading,
        }],
      }
    }),
  },
})

/** Local development content, based on the company catalogue supplied by the owner. */
export async function seedCompany(payload: Payload) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Company seed is available only in development and test environments')
  }

  async function ensure<T extends CollectionSlug>(collection: T, slug: string, data: RequiredDataFromCollectionSlug<T>) {
    const result = await payload.find({ collection, locale, draft: true, overrideAccess: true, limit: 1, where: { slug: { equals: slug } } })
    if (result.docs[0]) return result.docs[0]
    return payload.create({ collection, locale, overrideAccess: true, data, context })
  }

  async function media(filename: string, alt: string) {
    const filePath = path.resolve(process.cwd(), 'public/brand', filename)
    if (!existsSync(filePath)) return undefined
    const existing = await payload.find({ collection: 'media', locale, limit: 1, where: { filename: { equals: filename } } })
    if (existing.docs[0]) return existing.docs[0].id
    const uploaded = await payload.create({ collection: 'media', locale, context, data: { alt }, filePath })
    return uploaded.id
  }

  const [heroImage, proImage, aquaImage] = await Promise.all([
    media('hero.webp', 'نمایی از تجهیزات و فرایند تصفیه آب'),
    media('kit-pro.webp', 'معرفی سامانه تصفیه پساب صنعتی KIT-PRO'),
    media('kit-aqua.webp', 'معرفی سامانه تصفیه آب و نمک‌زدایی KIT-AQUA'),
  ])

  const industrial = await ensure('product-categories', 'industrial-wastewater', {
    title: 'تصفیه و بازچرخانی پساب صنعتی', slug: 'industrial-wastewater',
    description: 'راهکارهای تصفیه پساب صنعتی با طراحی متناسب با نوع آلاینده و هدف بازچرخانی آب.',
    _status: 'published',
  })
  async function ensureEquipmentCategory(category: (typeof equipmentCategories)[number]) {
    return ensure('product-categories', category.slug, {
      ...category,
      generateSlug: false,
      meta: { title: `${category.title} | چرخابان`, description: category.description },
      _status: 'published',
    })
  }

  const [water, wastewater, chemicals] = await Promise.all(
    equipmentCategories.map(ensureEquipmentCategory),
  )

  await ensure('products', 'kit-pro', {
    title: 'سامانه تصفیه پساب صنعتی KIT-PRO', slug: 'kit-pro', category: industrial.id,
    excerpt: 'راهکاری برای تصفیه پساب و بازگرداندن آب به چرخه مصرف صنعت، با طراحی متناسب با شرایط هر پروژه.',
    heroImage: proImage,
    content: richText(
      'KIT-PRO خانواده سامانه‌های تصفیه پساب صنعتی چرخابان است. طراحی سامانه با شناخت نوع پساب، کیفیت ورودی، ظرفیت مورد نیاز و کاربرد آب تصفیه‌شده آغاز می‌شود.',
      'در این راهکار، فرایندهای فیزیکی و الکتروشیمیایی همراه با کنترل پارامترهای عملیاتی به کار گرفته می‌شوند. انتخاب و ترکیب واحدها بر اساس مطالعه و آزمایش نمونه پساب انجام می‌شود.',
      'ساختار ماژولار سامانه امکان تنظیم طرح برای شرایط بهره‌برداری و محدودیت‌های محل نصب را فراهم می‌کند. مشخصات نهایی و عملکرد مورد انتظار، پس از بررسی فنی و در پیشنهاد اختصاصی پروژه تعیین می‌شوند.',
    ),
    specifications: [
      { label: 'کاربری اصلی', value: 'تصفیه و بازچرخانی پساب صنعتی' },
      { label: 'رویکرد فرایندی', value: 'ترکیب فرایندهای فیزیکی و الکتروشیمیایی' },
      { label: 'ساختار', value: 'ماژولار و قابل تطبیق با پروژه' },
      { label: 'ظرفیت و کیفیت خروجی', value: 'پس از بررسی مشخصات ورودی و هدف مصرف تعیین می‌شود' },
    ],
    applications: [
      { title: 'صنایع فلزی و معدنی', description: 'بررسی پساب و انتخاب فرایند متناسب با ترکیب آلاینده‌ها.' },
      { title: 'صنایع نساجی و رنگرزی', description: 'مطالعه تصفیه و امکان بازچرخانی پساب خطوط تولید.' },
      { title: 'صنایع غذایی و شیمیایی', description: 'طراحی بر پایه آنالیز پساب و الزامات مصرف مجدد.' },
    ],
    inventoryStatus: 'unknown', _status: 'published',
    meta: { title: 'KIT-PRO | تصفیه پساب صنعتی چرخابان', description: 'معرفی سامانه KIT-PRO برای تصفیه و بازچرخانی پساب صنعتی، کاربردها و مسیر بررسی فنی و استعلام.' },
  })

  await ensure('products', 'kit-aqua', {
    title: 'سامانه تصفیه آب و نمک‌زدایی KIT-AQUA', slug: 'kit-aqua', category: water.id,
    excerpt: 'تصفیه آب با طراحی مبتنی بر کیفیت منبع ورودی، نیاز مصرف‌کننده و شرایط بهره‌برداری.',
    heroImage: aquaImage,
    content: richText(
      'KIT-AQUA خانواده راهکارهای تصفیه آب و نمک‌زدایی چرخابان است. این سامانه برای بررسی نیازهای آب چاه، آب لب‌شور و منابع دیگر، با طراحی اختصاصی هر پروژه معرفی شده است.',
      'فناوری نمک‌زدایی خازنی CDI، پیش‌تصفیه، فیلتراسیون و کنترل فرایند می‌توانند با توجه به کیفیت آب و هدف مصرف در طرح سامانه به کار گرفته شوند.',
      'پیشنهاد نهایی پس از آنالیز آب ورودی و تعیین دبی، کیفیت خروجی مورد نیاز و شرایط محل ارائه می‌شود. هر کاربرد، به‌ویژه آب آشامیدنی، نیازمند بررسی و تأیید الزامات و آزمون‌های مرتبط است.',
    ),
    specifications: [
      { label: 'کاربری اصلی', value: 'تصفیه آب و نمک‌زدایی' },
      { label: 'فناوری معرفی‌شده', value: 'نمک‌زدایی خازنی CDI و فرایندهای تکمیلی' },
      { label: 'کنترل', value: 'کنترل فرایند و پایش متناسب با طرح پروژه' },
      { label: 'مبنای طراحی', value: 'آنالیز آب ورودی و کیفیت مورد نیاز مصرف' },
    ],
    applications: [
      { title: 'واحدهای صنعتی', description: 'بررسی تأمین آب متناسب با نیاز فرایند و تجهیزات.' },
      { title: 'مناطق روستایی و جزایر', description: 'مطالعه راهکار تصفیه منابع آب با توجه به شرایط محلی.' },
      { title: 'منابع آب چاه و لب‌شور', description: 'ارزیابی کیفیت منبع و امکان کاهش املاح برای مصرف مشخص.' },
    ],
    inventoryStatus: 'unknown', _status: 'published',
    meta: { title: 'KIT-AQUA | تصفیه آب و نمک‌زدایی چرخابان', description: 'آشنایی با سامانه KIT-AQUA، فناوری CDI، کاربردها و اطلاعات لازم برای طراحی و استعلام.' },
  })

  const equipmentCategoryIds = {
    'water-treatment': water.id,
    'wastewater-treatment': wastewater.id,
    'treatment-chemicals': chemicals.id,
  }

  for (const { category, slug, title, excerpt, paragraphs, applications, specifications, faq } of equipmentContent) {
    const questions = faq.flatMap<RichTextSection>(({ question, answer }) => [
      { heading: question, tag: 'h3' },
      answer,
    ])
    await ensure('products', slug, {
      title, slug, excerpt, applications, specifications,
      category: equipmentCategoryIds[category],
      generateSlug: false,
      content: richText(...paragraphs, { heading: 'پرسش‌های متداول', tag: 'h2' }, ...questions),
      meta: { title: `${title} | چرخابان`, description: excerpt },
      inventoryStatus: 'unknown',
      _status: 'published',
    })
  }

  const services = [
    { title: 'مطالعات و آنالیز تخصصی', description: 'نمونه‌برداری، شناخت کیفیت آب و پساب و بررسی نیاز پروژه برای انتخاب مسیر مناسب تصفیه.' },
    { title: 'طراحی و ساخت تجهیزات', description: 'طراحی فرایندی و مهندسی تجهیزات، ساخت سامانه‌های پایلوت و صنعتی متناسب با شرایط بهره‌برداری.' },
    { title: 'اجرای پروژه و راه‌اندازی', description: 'همراهی از طراحی مفهومی و ساخت تا نصب، راه‌اندازی، آموزش اپراتورها و تحویل مستندات فنی.' },
    { title: 'پشتیبانی و خدمات پس از فروش', description: 'پایش عملکرد، سرویس دوره‌ای، عیب‌یابی و پشتیبانی فنی سامانه‌های نصب‌شده.' },
  ]
  const processSteps = [
    { title: 'شناخت نیاز', description: 'نوع منبع، هدف مصرف، دبی و محدودیت‌های پروژه را با هم مشخص می‌کنیم.' },
    { title: 'مطالعه و آزمایش', description: 'بر پایه آنالیز ورودی و در صورت نیاز آزمایش پایلوت، مسیر تصفیه بررسی می‌شود.' },
    { title: 'طراحی و ساخت', description: 'پیشنهاد فنی و اجزای سامانه متناسب با شرایط توافق‌شده طراحی و ساخته می‌شوند.' },
    { title: 'راه‌اندازی و همراهی', description: 'نصب، آموزش و پایش عملکرد، مسیر انتقال سامانه به بهره‌برداری را کامل می‌کنند.' },
  ]
  const faqs = [
    { question: 'برای دریافت پیشنهاد فنی چه اطلاعاتی لازم است؟', answer: 'نوع منبع آب یا پساب، آنالیز موجود، دبی مورد نیاز، هدف مصرف آب خروجی و شرایط محل نصب، نقطه شروع بررسی فنی هستند.' },
    { question: 'آیا سامانه‌ها برای هر پروژه یکسان‌اند؟', answer: 'طرح نهایی با توجه به کیفیت ورودی، هدف مصرف، ظرفیت و شرایط بهره‌برداری تنظیم می‌شود. مشخصات فنی هر پروژه در پیشنهاد آن تعیین خواهد شد.' },
    { question: 'آیا امکان بررسی بازچرخانی پساب وجود دارد؟', answer: 'بله، امکان‌سنجی بازچرخانی با مطالعه کیفیت پساب و نیاز مصرف انجام می‌شود و ممکن است به آزمایش‌های تکمیلی یا پایلوت نیاز داشته باشد.' },
    { question: 'چگونه استعلام ثبت کنم؟', answer: 'از فرم استعلام، خانواده محصول مورد نظر و شرح نیاز پروژه را ارسال کنید. اگر آنالیز آب در دسترس دارید، آماده‌بودن آن را در توضیحات اعلام کنید.' },
  ]

  const settings = await payload.findGlobal({ slug: 'site-settings', locale, overrideAccess: true })
  if (!settings.intro) {
    await payload.updateGlobal({ slug: 'site-settings', locale, overrideAccess: true, context, data: {
      heroTitle: 'آینده آب را دوباره می‌سازیم',
      heroDescription: 'طراحی و ساخت سامانه‌های تصفیه آب و پساب، با نگاهی به بازچرخانی، نیاز صنعت و پایداری منابع آب.',
      intro: 'چرخابان در زمینه طراحی، توسعه و ساخت سامانه‌های تصفیه آب و پساب و ارائه خدمات مهندسی فعالیت می‌کند. مسیر کار از شناخت دقیق مسئله آغاز می‌شود و با انتخاب فرایند، ساخت، راه‌اندازی و پشتیبانی ادامه پیدا می‌کند.',
      services, processSteps, faq: faqs, catalogueApproved: false,
    } })
  }

  const pageEntries = [
    ['home', 'چرخابان', 'طراحی و ساخت سامانه‌های تصفیه آب و پساب و خدمات مهندسی چرخابان.', [
      'آب، بخشی از آینده صنعت است. چرخابان با طراحی و ساخت سامانه‌های تصفیه آب و پساب، به بررسی راهکارهای متناسب با نیاز هر پروژه می‌پردازد.',
      'از تصفیه پساب صنعتی KIT-PRO تا تصفیه آب و نمک‌زدایی KIT-AQUA، نقطه شروع هر پیشنهاد، شناخت کیفیت ورودی و هدف مصرف است.',
    ]],
    ['about', 'درباره چرخابان', 'آشنایی با رویکرد چرخابان در طراحی، توسعه و ساخت سامانه‌های تصفیه آب و پساب.', [
      'چرخابان بر توسعه راهکارهای تصفیه آب و پساب با توجه به نیاز واقعی صنعت و شرایط بهره‌برداری تمرکز دارد.',
      'ترکیب مطالعه، طراحی مهندسی و ساخت تجهیزات، زمینه ارائه راهکارهای قابل تطبیق با هر پروژه را فراهم می‌کند. خدمات شرکت از بررسی اولیه و آنالیز تا راه‌اندازی و پشتیبانی سامانه ادامه دارد.',
      'در انتخاب فرایند، کیفیت آب و پساب، ظرفیت، مصرف انرژی، مواد مصرفی و سهولت بهره‌برداری بررسی می‌شوند. هدف، تعریف راهکاری روشن و قابل پایش برای مسئله هر پروژه است.',
    ]],
    ['services', 'خدمات مهندسی آب و پساب', 'از شناخت مسئله و آنالیز تخصصی تا طراحی، ساخت، راه‌اندازی و پشتیبانی سامانه‌های تصفیه.', services.map(service => `${service.title} — ${service.description}`)],
  ] as const

  for (const [slug, title, description, paragraphs] of pageEntries) {
    const data: RequiredDataFromCollectionSlug<'pages'> = {
      title, slug, hero: { type: 'lowImpact', richText: richText(title) },
      layout: [{ blockType: 'content', columns: [{ size: 'full', richText: richText(...paragraphs) }] }],
      meta: { title: `${title} | چرخابان`, description }, _status: 'published',
    }
    const existing = await payload.find({ collection: 'pages', draft: true, locale, limit: 1, where: { slug: { equals: slug } } })
    const document = existing.docs[0]
    const isKnownFixture = slug === 'home' && document?.title === 'چرخابان' && document.meta?.description === 'محتوای آزمایشی سایت چرخابان برای بررسی فنی.'
    if (document && isKnownFixture) {
      await payload.update({ collection: 'pages', id: document.id, locale, overrideAccess: true, context, data })
    } else if (!document) {
      await payload.create({ collection: 'pages', locale, overrideAccess: true, context, data })
    }
  }

  const articles = [
    {
      slug: 'industrial-wastewater-reuse', title: 'بازچرخانی پساب صنعتی از کجا شروع می‌شود؟',
      description: 'چهار پرسش پایه برای شناخت پساب، تعریف هدف بازچرخانی و آماده‌کردن اطلاعات یک پروژه تصفیه.',
      image: proImage || heroImage,
      paragraphs: [
        'بازچرخانی پساب از انتخاب دستگاه آغاز نمی‌شود. ابتدا باید روشن شود پساب از کدام فرایند تولید می‌آید، چه تغییراتی در طول زمان دارد و آب تصفیه‌شده قرار است در کجا مصرف شود.',
        'آنالیز نماینده و شناخت نوسان‌ها اهمیت دارد. نتیجه یک نمونه، به‌تنهایی همه شرایط بهره‌برداری را نشان نمی‌دهد. زمان نمونه‌برداری، تغییر مواد اولیه و برنامه تولید می‌توانند بر ترکیب پساب اثر بگذارند.',
        'گام بعد، تعریف کیفیت مورد نیاز خروجی است. مصرف در یک فرایند صنعتی، شست‌وشو یا تخلیه، الزام‌های یکسانی ندارد. این هدف بر انتخاب واحدهای تصفیه و نحوه پایش اثر می‌گذارد.',
        'در نهایت باید ظرفیت، فضای در دسترس، انرژی، مواد مصرفی و شرایط بهره‌برداری بررسی شوند. آزمایش پایلوت در پروژه‌هایی که داده کافی ندارند، می‌تواند به روشن‌شدن رفتار فرایند کمک کند.',
        'برای شروع گفت‌وگوی فنی، نوع صنعت، دبی تقریبی، آنالیز موجود و هدف مصرف را آماده کنید. پیشنهاد نهایی پس از بررسی اطلاعات پروژه تدوین می‌شود.',
      ],
    },
    {
      slug: 'choosing-water-treatment', title: 'انتخاب سامانه تصفیه آب بر پایه آنالیز ورودی',
      description: 'چرا شناخت منبع آب، کیفیت مورد نیاز و شرایط بهره‌برداری پیش از انتخاب فناوری تصفیه اهمیت دارد؟',
      image: aquaImage || heroImage,
      paragraphs: [
        'نام یک فناوری به‌تنهایی برای انتخاب سامانه تصفیه آب کافی نیست. آب چاه، آب لب‌شور و منابع سطحی می‌توانند از نظر املاح، ذرات و دیگر پارامترهای کیفی تفاوت داشته باشند.',
        'آنالیز ورودی، نقطه شروع طراحی است. اطلاعاتی مانند ترکیب املاح، کدورت و ویژگی‌های مرتبط با مصرف، به بررسی پیش‌تصفیه و فرایند اصلی کمک می‌کنند.',
        'هدف مصرف نیز باید روشن باشد. آب مورد نیاز تجهیزات صنعتی ممکن است با آب یک کاربرد دیگر الزامات متفاوتی داشته باشد. هرگونه استفاده آشامیدنی، به بررسی و تأیید استانداردها و آزمون‌های مربوط نیاز دارد.',
        'ظرفیت، نوسان مصرف، فضای نصب، تأمین انرژی و برنامه نگهداری، بخش دیگری از مسئله هستند. این اطلاعات باید در کنار داده کیفی ورودی بررسی شوند.',
        'برای دریافت پیشنهاد اولیه، منبع آب، آنالیز موجود، دبی و کیفیت مورد نیاز خروجی را ارسال کنید. بررسی فنی می‌تواند مشخص کند کدام فرایند یا ترکیب فرایندها مناسب پروژه است.',
      ],
    },
  ]
  for (const article of articles) {
    await ensure('posts', article.slug, {
      title: article.title, slug: article.slug, heroImage: article.image,
      content: richText(...article.paragraphs), _status: 'published',
      meta: { title: article.title, description: article.description },
    })
  }

  const navItems = [
    ['محصولات', '/products'], ['خدمات', '/services'], ['پروژه‌ها', '/projects'],
    ['مقالات', '/posts'], ['درباره ما', '/about'], ['تماس و استعلام', '/contact'],
  ].map(([label, url]) => ({ link: { type: 'custom' as const, label, url } }))
  for (const slug of ['header', 'footer'] as const) {
    const current = await payload.findGlobal({ slug, locale })
    if (!current.navItems?.length) await payload.updateGlobal({ slug, locale, context, data: { navItems } })
  }
}
