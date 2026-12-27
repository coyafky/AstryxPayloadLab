// Demo rows only. Never overwrite an existing SKU matrix.
import { getPayload } from 'payload'
import config from '../src/payload.config.ts'
const payload = await getPayload({ config })
const examples = {
  'FW-19': [
    ['DEMO-FW19-GR', '19', '8.5J', '5×114.3', 35, 'brushed-grey'],
    ['DEMO-FW19-BK', '19', '8.5J', '5×112', 42, 'matte-black'],
    ['DEMO-FW20-BK', '20', '9J', '5×114.3', 40, 'matte-black'],
    ['DEMO-FW19-OFF', '19', '8.5J', '5×114.3', 35, 'matte-black', false],
  ],
  'FF-18': [
    ['DEMO-FF18-BK', '18', '8J', '5×112', 42, 'matte-black'],
    ['DEMO-FF18-BR', '18', '8J', '5×114.3', 38, 'bronze'],
  ],
}
try {
  for (const [model, rows] of Object.entries(examples)) {
    const { docs } = await payload.find({
      collection: 'products',
      where: { model: { equals: model } },
      limit: 2,
      depth: 0,
    })
    if (docs.length !== 1 || docs[0].skus?.length) continue
    const skus = rows.map(([code, diameter, widthJ, pcd, offset, finish, available = true]) => ({
      code,
      diameter,
      widthJ,
      pcd,
      offset,
      finish,
      available,
    }))
    await payload.update({ collection: 'products', id: docs[0].id, data: { skus }, depth: 0 })
    console.log(model, skus.length)
  }
} finally {
  await payload.destroy()
}
