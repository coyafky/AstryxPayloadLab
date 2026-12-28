// @vitest-environment node
import { expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { projectCatalog } from '@/server/procurement/projectCatalog'
import type { Product } from '@/payload-types'

function runtimeImports(source: string): string[] {
  const specs: string[] = []
  for (const match of source.matchAll(
    /(?:^|\n)\s*import\s+(?!type\b)[\s\S]*?from\s+['"]([^'"]+)['"]/g,
  ))
    specs.push(match[1])
  for (const match of source.matchAll(/(?:^|\n)\s*import\s+['"]([^'"]+)['"]/g)) specs.push(match[1])
  for (const match of source.matchAll(/import\s*\(\s*['"]([^'"]+)['"]\s*\)/g)) specs.push(match[1])
  return specs
}

function targetOf(fromFile: string, spec: string): string {
  if (spec.startsWith('.')) return resolve(fromFile, '..', spec).slice(process.cwd().length + 1)
  return spec.replace(/^@\//, 'src/')
}

function sourceFiles(root: string): string[] {
  const dir = resolve('src', root)
  const files: string[] = []
  for (const file of readdirSync(dir, { recursive: true, encoding: 'utf8' })) {
    if (/\.tsx?$/.test(file)) files.push(resolve(dir, file))
  }
  return files
}

it('projects public media once, drops unavailable rows and does not leak raw documents', () => {
  const image = { url: '/wheel.webp', mimeType: 'image/webp', internal: 'private' }
  const item = {
    id: 1,
    name: 'Wheel',
    internal: 'private',
    image,
    gallery: [image, 123, { url: '/clip', mimeType: 'video/mp4' }, { url: '/details.webp' }],
    skus: [
      { code: 'A', available: true },
      { code: 'B', available: false },
    ],
  } as unknown as Product
  const result = projectCatalog([], [item, { ...item, id: 2, skus: item.skus?.slice(1) }])
  expect(result.products).toHaveLength(1)
  expect(result.products[0]).toMatchObject({
    imageUrl: image.url,
    photos: ['/details.webp'],
    alternate: '/details.webp',
    skus: [{ code: 'A' }],
  })
  expect(JSON.stringify(result)).not.toContain('private')
})

it('keeps procurement dependencies flowing from the interface and server to the domain', () => {
  for (const [root, forbidden] of [
    [
      'domain',
      /^(react|next|payload|@payload-config|@astryxdesign|src\/(components|server|app|collections))(\/|$)/,
    ],
    ['server', /^src\/(components|app)(\/|$)/],
    ['components/mobile', /^(payload|@payload-config|src\/(server|collections|app\/api))(\/|$)/],
  ] as const) {
    for (const path of sourceFiles(root)) {
      const file = path.slice(resolve('src').length + 1)
      for (const [, spec] of readFileSync(path, 'utf8').matchAll(
        /(?:from\s+|import\s*\(?\s*)['"]([^'"]+)['"]/g,
      )) {
        expect(targetOf(path, spec), file + ' imports ' + spec).not.toMatch(forbidden)
      }
    }
  }
})

it('keeps feature components off direct payload, collections and routes', () => {
  for (const path of sourceFiles('components')) {
    const file = path.slice(resolve('src').length + 1)
    const source = readFileSync(path, 'utf8')
    const client = /^['"]use client['"]/m.test(source)
    for (const spec of runtimeImports(source)) {
      expect(spec, file + ' imports ' + spec).not.toMatch(
        /^(payload|@payload-config|server-only|@\/(collections|app)(\/|$))/,
      )
      if (client) expect(spec, file + ' imports ' + spec).not.toMatch(/^@\/server(\/|$)/)
    }
  }
})

it('keeps feature routes thin: no payload or database access inside the page module', () => {
  const routes = [
    'app/(frontend)/[locale]/products/page.tsx',
    'app/(frontend)/[locale]/products/[slug]/page.tsx',
    'app/(frontend)/[locale]/compare/page.tsx',
    'app/(frontend)/[locale]/home-lab/page.tsx',
    'app/(frontend)/[locale]/rfq/page.tsx',
    'app/(frontend)/[locale]/rfq/basket/page.tsx',
  ]
  for (const route of routes) {
    const source = readFileSync(resolve('src', route), 'utf8')
    for (const spec of runtimeImports(source)) {
      expect(spec, route + ' imports ' + spec).not.toMatch(
        /^(payload|@payload-config|server-only)$/,
      )
    }
  }
})
