import assert from 'node:assert/strict'
import { chatLink, route, visible } from '../src/components/floating/tools'
import type { FloatingTool } from '../src/payload-types'

const settings: FloatingTool = {
  id: 1,
  enabled: true,
  desktop: true,
  mobile: true,
  scope: 'include',
  paths: '/\n/products/*\n/about',
}
assert.equal(route('/zh/'), '/')
assert.equal(route('/ar/about/'), '/about')
assert.equal(route('/posts/example'), '/posts/example')
assert(visible(settings, '/', false))
assert(visible(settings, '/products/abc', true))
assert(!visible(settings, '/products', false))
assert(!visible(settings, '/products-other/abc', false))
assert(!visible({ ...settings, scope: 'exclude' }, '/about', true))
assert(visible({ ...settings, scope: 'exclude' }, '/rfq', true))
assert(!visible({ ...settings, enabled: false }, '/', false))
assert(!visible({ ...settings, mobile: false }, '/', true))
assert(!visible({ ...settings, desktop: false }, '/', false))
const url = 'https://example.org/zh/products/fw-19'
const product = { id: 9, name: '轮毂 & wheel', model: 'FW-19', quantity: 120 }
const href = new URL(
  chatLink('+1 (202) 555-0100', 'zh', url, product, '{product} {model} {quantity} {url}'),
)
assert.equal(href.pathname, '/12025550100')
assert.equal(href.searchParams.get('text'), '轮毂 & wheel FW-19 120 ' + url)
assert.equal(chatLink('', 'en', url, null), '')
console.log('Floating toolbar checks passed')
