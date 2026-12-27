const labEmail = process.env.PAYLOAD_EMAIL
if (!labEmail) throw new Error('Set PAYLOAD_EMAIL locally')
const labPassword = process.env.PAYLOAD_PASSWORD
if (!labPassword) throw new Error('Set PAYLOAD_PASSWORD locally')
import { getPayload } from 'payload'
import config from '../src/payload.config'

const payload = await getPayload({ config })
const users = await payload.find({ collection: 'users', limit: 1, depth: 0 })
if (!users.docs.length) {
  const user = await payload.create({
    collection: 'users',
    data: { email: labEmail, name: 'Lab Admin', password: labPassword },
  })
  console.log(`created admin user ${user.id}`)
} else {
  console.log(`admin user exists: ${users.docs[0].email}`)
}
process.exit(0)
