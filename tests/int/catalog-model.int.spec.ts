// @vitest-environment node
import { describe, expect, it } from 'vitest'

import type { CatalogCategory, CatalogProduct } from '@/domain/procurement/catalog'
import {
  MAX_COMPARE,
  countFacets,
  filterProducts,
  mergeFacets,
  scopeProducts,
  sortProducts,
  tokensOf,
} from '@/domain/procurement/catalogQuery'
import { buildCompareRows, parseCompareIds, type CompareColumn } from '@/domain/procurement/compare'
import { parseProductContent, splitList } from '@/domain/procurement/productContent'
import type { WheelSku } from '@/domain/procurement/wheelSku'

const grey: WheelSku = {
  code: 'A',
  available: true,
  diameter: '19',
  widthJ: '8.5J',
  pcd: '5×114.3',
  offset: 35,
  finish: 'brushed-grey',
}
const black: WheelSku = { ...grey, code: 'B', finish: 'matte-black' }

function product(overrides: Partial<CatalogProduct> = {}): CatalogProduct {
  return {
    id: 1,
    slug: 'wheel',
    model: 'FW-19',
    name: 'Forged wheel',
    description: 'Forged wheel',
    imageUrl: null,
    imageAlt: 'Forged wheel',
    categorySlug: 'forged-wheels',
    categoryName: 'Forged wheels',
    priceMin: 120,
    priceMax: 400,
    moq: 4,
    leadTime: '12 days',
    highlights: [],
    facets: { material: '6061' },
    searchText: 'fw-19 forged wheel',
    skus: [],
    ...overrides,
  }
}

const categories: CatalogCategory[] = [
  {
    slug: 'forged',
    name: 'Forged',
    description: '',
    facets: [
      {
        key: 'material',
        label: 'Material',
        options: [{ value: '6061', label: '6061-T6', count: 1 }],
      },
    ],
  },
  {
    slug: 'flow',
    name: 'Flow',
    description: '',
    facets: [
      {
        key: 'material',
        label: 'Material',
        options: [
          { value: '6061', label: '6061-T6', count: 2 },
          { value: 'a356', label: 'A356', count: 1 },
        ],
      },
    ],
  },
]

describe('catalog query model', () => {
  it('normalizes search tokens and merges shared facet keys across categories', () => {
    expect(tokensOf('  19"   MATTE ')).toEqual(['19"', 'matte'])
    const merged = mergeFacets(categories)
    expect(merged).toHaveLength(1)
    expect(merged[0].options).toEqual([
      { value: '6061', label: '6061-T6', count: 3 },
      { value: 'a356', label: 'A356', count: 1 },
    ])
  })

  it('filters by category, text and attributes, then sorts with nulls last', () => {
    const a = product({ id: 1, skus: [grey, black] })
    const b = product({
      id: 2,
      slug: 'flow',
      model: 'FF-18',
      categorySlug: 'flow',
      priceMin: null,
      priceMax: 90,
      moq: null,
      searchText: 'ff-18 flow wheel',
      skus: [],
    })
    expect(scopeProducts([a, b], 'flow').map((p) => p.id)).toEqual([2])
    expect(
      filterProducts([a, b], { material: ['6061'] }, ['matte'], 'en').map((p) => p.id),
    ).toEqual([1])
    expect(filterProducts([a, b], {}, ['flow'], 'en').map((p) => p.id)).toEqual([2])
    expect(sortProducts([a, b], 'priceAsc').map((p) => p.id)).toEqual([2, 1])
    expect(sortProducts([a, b], 'priceDesc').map((p) => p.id)).toEqual([1, 2])
    expect(sortProducts([a, b], 'moqAsc').map((p) => p.id)).toEqual([1, 2])
  })

  it('counts facet options ignoring only the facet itself', () => {
    const a = product({ id: 1, skus: [grey, black], facets: { material: '6061', diameter: '19' } })
    const b = product({
      id: 2,
      skus: [],
      categorySlug: 'flow',
      facets: { material: 'a356', diameter: '18' },
    })
    const facets = [
      {
        key: 'material',
        label: 'Material',
        options: [
          { value: '6061', label: '6061', count: 0 },
          { value: 'a356', label: 'A356', count: 0 },
        ],
      },
      {
        key: 'diameter',
        label: 'Diameter',
        options: [{ value: '19', label: '19"', count: 0 }],
      },
    ]
    const counted = countFacets([a, b], facets, { material: ['a356'] }, [], 'en')
    expect(counted[0].options.map((o) => [o.value, o.count])).toEqual([
      ['6061', 1],
      ['a356', 1],
    ])
    expect(counted[1].options[0].count).toBe(0)
  })
})

describe('comparison model', () => {
  const copy = {
    rows: {
      model: 'Model',
      category: 'Category',
      price: 'Price',
      moq: 'MOQ',
      leadTime: 'Lead time',
    },
    moqValue: (n: number) => `${n} pcs`,
    priceOnRequest: 'Price on request',
    none: '—',
  }

  it('parses unique positive ids and caps the list', () => {
    expect(parseCompareIds(undefined)).toEqual([])
    expect(parseCompareIds('9, 10,9,-1,abc,0,11,12,13')).toEqual([9, 10, 11, 12])
    expect(MAX_COMPARE).toBe(4)
  })

  it('builds base rows plus the ordered union of category attributes', () => {
    const columns: CompareColumn[] = [
      {
        id: 9,
        slug: 'fw-19',
        model: 'FW-19',
        name: 'Forged',
        categoryName: 'Forged wheels',
        priceMin: 120,
        priceMax: 425,
        moq: 4,
        leadTime: '12–20 days',
        image: null,
        attributes: [
          { key: 'diameter', label: 'Diameter', value: '19"' },
          { key: 'weight', label: 'Weight', value: '8.6 kg' },
        ],
      },
      {
        id: 10,
        slug: 'ff-18',
        model: null,
        name: 'Flow formed',
        categoryName: null,
        priceMin: null,
        priceMax: null,
        moq: null,
        leadTime: '',
        image: null,
        attributes: [{ key: 'weight', label: 'Weight', value: '9.4 kg' }],
      },
    ]
    const rows = buildCompareRows(columns, copy)
    expect(rows.map((r) => r.key)).toEqual([
      'model',
      'category',
      'price',
      'moq',
      'leadTime',
      'diameter',
      'weight',
    ])
    expect(rows.find((r) => r.key === 'price')?.values).toEqual(['$120 – $425', 'Price on request'])
    expect(rows.find((r) => r.key === 'diameter')?.values).toEqual(['19"', '—'])
    expect(rows.find((r) => r.key === 'model')?.values).toEqual(['FW-19', '—'])
    expect(buildCompareRows([], copy)).toEqual([])
  })
})

describe('product content parsing', () => {
  it('falls back on broken JSON and splits keyword lists across commas/newlines', () => {
    expect(parseProductContent({ variants: '{bad', specs: '[{"label":"A","value":"1"}]' })).toEqual(
      {
        variants: [],
        specs: [{ label: 'A', value: '1' }],
        customizations: [],
        keywords: [],
        applications: [],
      },
    )
    expect(splitList('a, b，c\nd , ')).toEqual(['a', 'b', 'c', 'd'])
  })
})
