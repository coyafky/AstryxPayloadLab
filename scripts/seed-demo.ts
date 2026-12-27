const labEmail = process.env.PAYLOAD_EMAIL
if (!labEmail) throw new Error('Set PAYLOAD_EMAIL locally')
const labPassword = process.env.PAYLOAD_PASSWORD
if (!labPassword) throw new Error('Set PAYLOAD_PASSWORD locally')
import config from '@payload-config'
import { createLocalReq, getPayload } from 'payload'

import { seed } from '../src/endpoints/seed'

const payload = await getPayload({ config })

const existingUsers = await payload.find({ collection: 'users', limit: 1, depth: 0 })
let user = existingUsers.docs[0]

if (!user) {
  user = await payload.create({
    collection: 'users',
    data: {
      email: labEmail,
      name: 'Lab Admin',
      password: labPassword,
    },
  })
}

const req = await createLocalReq({ user }, payload)
await seed({ payload, req })

const products = await payload.find({ collection: 'products', limit: 5, depth: 2 })
payload.logger.info(`Seeded ${products.docs.length} product(s): ${products.docs.map((p) => p.name).join(', ')}`)

process.exit(0)
