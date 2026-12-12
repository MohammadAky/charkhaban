import { contentRevalidation } from '@/cms/hooks/revalidateContent'
const hooks = contentRevalidation('pages')
export const revalidatePage = hooks.afterChange
export const revalidateDelete = hooks.afterDelete
