const labEmail = process.env.PAYLOAD_EMAIL
if (!labEmail) throw new Error('Set PAYLOAD_EMAIL locally')
import crypto from 'crypto'

import { getPayload } from 'payload'

import config from '../src/payload.config'

const baseURL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

async function callMcp(apiKey: string, method: string, params: Record<string, unknown> = {}) {
  const res = await fetch(`${baseURL}/api/mcp`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  })
  const text = await res.text()
  let data: any = null
  try {
    data = JSON.parse(text)
  } catch {
    const dataLines = text
      .split('\n')
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice(5).trim())
    const last = dataLines.filter((line) => line && line !== '[DONE]').pop()
    if (last) data = JSON.parse(last)
  }
  return { status: res.status, data, raw: data ? null : text.slice(0, 300) }
}

const payload = await getPayload({ config })
const users = await payload.find({
  collection: 'users',
  where: { email: { equals: labEmail } },
  limit: 1,
})
const admin = users.docs[0]
if (!admin) throw new Error('admin user not found')

const apiKey = `mcp_${crypto.randomBytes(24).toString('hex')}`
const keyDoc = await payload.create({
  collection: 'payload-mcp-api-keys',
  overrideAccess: true,
  data: {
    label: 'MCP smoke test (temporary)',
    description: 'Temporary key created by scripts/mcp-smoke-test.ts',
    user: admin.id,
    apiKey,
    enableAPIKey: true,
    pages: { find: true, create: true, update: true },
    posts: { find: true, create: true, update: true },
    products: { find: true, create: true, update: true },
    productCategories: { find: true, create: true, update: true },
    media: { find: true, create: true, update: true },
    categories: { find: true, create: true, update: true },
    pageMeta: { find: true, create: true, update: true },
    inquiries: { find: true, update: true },
    header: { find: true, update: true },
    footer: { find: true, update: true },
    floatingTools: { find: true, update: true },
  },
})

try {
  const unauthorized = await fetch(`${baseURL}/api/mcp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} }),
  })

  const list = await callMcp(apiKey, 'tools/list')
  const tools: Array<{ name: string; description?: string }> = list.data?.result?.tools ?? []
  const toolNames = tools.map((tool) => tool.name)

  const pages = await callMcp(apiKey, 'tools/call', {
    name: 'findPages',
    arguments: { limit: 3, depth: 1 },
  })
  const pagesText: string = pages.data?.result?.content?.[0]?.text ?? ''

  const products = await callMcp(apiKey, 'tools/call', {
    name: 'findProducts',
    arguments: { limit: 1, depth: 0, locale: 'zh' },
  })
  const productsText: string = products.data?.result?.content?.[0]?.text ?? ''

  const header = await callMcp(apiKey, 'tools/call', {
    name: 'findHeader',
    arguments: { depth: 0 },
  })
  const headerText: string = header.data?.result?.content?.[0]?.text ?? ''

  const toolbar = await callMcp(apiKey, 'tools/call', {
    name: 'findFloatingTools',
    arguments: { depth: 0, locale: 'zh' },
  })
  const toolbarText: string = toolbar.data?.result?.content?.[0]?.text ?? ''
  if (!toolbarText.includes('Global "floating-tools"')) throw Error('Toolbar read failed')
  if (process.env.TEST_TOOLBAR_WRITE === '1') {
    // Exercise update permissions without changing any saved tool or translation.
    const saved = await callMcp(apiKey, 'tools/call', {
      name: 'updateFloatingTools',
      arguments: { locale: 'zh', depth: 0 },
    })
    if (!saved.data?.result?.content?.[0]?.text?.includes('updated successfully')) {
      throw Error('Toolbar update failed')
    }
    console.log('Floating tools read and update OK')
  }

  // A tool the key has no capability for must not be registered.
  const forbidden = toolNames.includes('deletePages') || toolNames.includes('createInquiries')

  const expectedTools = [
    'findPages',
    'createPages',
    'updatePages',
    'findPosts',
    'findProducts',
    'createProducts',
    'updateProducts',
    'findProductCategories',
    'findMedia',
    'findCategories',
    'findPageMeta',
    'createPageMeta',
    'updatePageMeta',
    'findInquiries',
    'updateInquiries',
    'findHeader',
    'updateHeader',
    'findFooter',
    'updateFooter',
    'findFloatingTools',
    'updateFloatingTools',
  ]
  const missing = expectedTools.filter((name) => !toolNames.includes(name))

  console.log(
    JSON.stringify(
      {
        keyDocId: keyDoc.id,
        unauthorizedStatus: unauthorized.status,
        toolsStatus: list.status,
        toolCount: tools.length,
        toolNames,
        missing,
        forbiddenRespected: !forbidden,
        pagesCall: {
          status: pages.status,
          isError: pages.data?.result?.isError ?? null,
          mentionsHome: pagesText.includes('Home'),
          excerpt: pagesText.slice(0, 180),
        },
        productsCall: {
          status: products.status,
          isError: products.data?.result?.isError ?? null,
          mentionsFW19: productsText.includes('FW-19'),
          excerpt: productsText.slice(0, 180),
        },
        headerCall: {
          status: header.status,
          isError: header.data?.result?.isError ?? null,
          excerpt: headerText.slice(0, 180),
        },
      },
      null,
      2,
    ),
  )
} finally {
  await payload.delete({
    collection: 'payload-mcp-api-keys',
    id: keyDoc.id,
    overrideAccess: true,
  })
  console.log(`\nTemporary MCP API key ${keyDoc.id} deleted.`)
}

process.exit(0)
