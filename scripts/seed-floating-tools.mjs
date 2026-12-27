// Seed only a new local Global. Content translations can be edited in Payload.
const base = 'http://127.0.0.1:3000/api/'
let token
async function api(path, body) {
  const res = await fetch(base + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'JWT ' + token } : {}),
    },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  if (!res.ok) throw Error(JSON.stringify(data.errors))
  return data
}
const path = 'globals/floating-tools'
if ((await api(path)).id) throw Error('Floating tools already configured. No changes made.')
token = (
  await api('users/login', {
    email: process.env.PAYLOAD_EMAIL,
    password: process.env.PAYLOAD_PASSWORD,
  })
).token
const result = await api(path + '?locale=en', {
  enabled: true,
  desktop: true,
  mobile: true,
  position: 'right',
  scope: 'all',
  tools: [
    { blockType: 'whatsapp' },
    { blockType: 'email' },
    { blockType: 'qrCode', source: 'whatsapp', device: 'desktop' },
    { blockType: 'quickQuote' },
    { blockType: 'backToTop' },
  ],
})
console.log(result.result.tools.map((t) => t.blockType))
