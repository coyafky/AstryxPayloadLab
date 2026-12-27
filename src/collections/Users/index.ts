import { adminLabel, collectionLabels } from '@/utilities/adminLabels'
import type { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: collectionLabels('用户', 'User', 'ผู้ใช้', 'مستخدم', 'Users', 'المستخدمون'),
  access: {
    admin: authenticated,
    create: authenticated,
    delete: authenticated,
    read: authenticated,
    update: authenticated,
  },
  admin: {
    defaultColumns: ['name', 'email'],
    useAsTitle: 'name',
  },
  auth: true,
  fields: [
    {
      name: 'name',
      label: adminLabel('姓名', 'Name', 'ชื่อ', 'الاسم'),
      type: 'text',
    },
  ],
  timestamps: true,
}
