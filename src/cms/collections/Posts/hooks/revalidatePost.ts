import { contentRevalidation } from '@/cms/hooks/revalidateContent'
const hooks = contentRevalidation('posts')
export const revalidatePost = hooks.afterChange
export const revalidateDelete = hooks.afterDelete
