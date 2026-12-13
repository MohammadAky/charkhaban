export type InquiryInput = {
  name: string
  phone: string
  email: string
  company: string
  product?: number
  message: string
  website: string
}

const digits = (value: string) => value.replace(/[۰-۹٠-٩]/g, character => {
  const code = character.charCodeAt(0)
  return String(code >= 0x6f0 ? code - 0x6f0 : code - 0x660)
})

export function validateInquiry(input: unknown): InquiryInput | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null
  const fields = input as Record<string, unknown>
  if (['name', 'phone', 'email', 'company', 'message', 'website'].some(key => fields[key] !== undefined && typeof fields[key] !== 'string')) return null
  const read = (key: string) => typeof fields[key] === 'string' ? fields[key].trim() : ''
  const name = read('name')
  const phone = digits(read('phone')).replace(/[\s()-]/g, '')
  const email = read('email')
  const company = read('company')
  const message = read('message')
  const website = read('website')
  const rawProduct = fields.product
  const product = rawProduct === undefined || rawProduct === '' || rawProduct === null
    ? undefined : typeof rawProduct === 'number' || typeof rawProduct === 'string' ? Number(rawProduct) : NaN
  if (name.length < 2 || name.length > 100 || phone.length > 30 || !/^(?:09\d{9}|\+[1-9]\d{8,14})$/.test(phone)) return null
  if (email.length > 254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return null
  if (company.length > 160 || message.length < 10 || message.length > 4000 || website.length > 200) return null
  if (product !== undefined && (!Number.isSafeInteger(product) || product < 1)) return null
  return { name, phone, email, company, product, message, website }
}
