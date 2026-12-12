import { adminOnly } from '@/cms/access/roles'
import type { GlobalConfig } from 'payload'

import { link } from '@/cms/fields/link'
import { revalidateHeader } from '@/cms/globals/Header/hooks/revalidateHeader'

export const Header: GlobalConfig = {
  slug: 'header',
  access: {
    read: () => true,
    update: adminOnly,
  },
  fields: [
    {
      name: 'navItems',
      localized: true,
      type: 'array',
      fields: [
        link({
          appearances: false,
        }),
      ],
      maxRows: 6,
      admin: {
        initCollapsed: true,
        components: {
          RowLabel: '@/cms/admin/HeaderRowLabel#RowLabel',
        },
      },
    },
  ],
  hooks: {
    afterChange: [revalidateHeader],
  },
}
