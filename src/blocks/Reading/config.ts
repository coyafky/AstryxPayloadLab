import type { Block, Field } from 'payload'
import { adminLabel } from '@/utilities/adminLabels'

const story = adminLabel('交互图文', 'Interactive story', 'เรื่องราวแบบโต้ตอบ', 'قصة تفاعلية')
const numbers = adminLabel('数据展示', 'Count up', 'ตัวเลข', 'المؤشرات')
const title = (name: string, label: string): Field => ({
  name,
  label,
  type: 'text',
  localized: true,
  required: true,
})
const lead = (): Field[] => [
  title('heading', '章节标题'),
  { name: 'intro', label: '导语', type: 'textarea', localized: true },
]
export const readingBlocks: Block[] = [
  {
    slug: 'interactiveStory',
    interfaceName: 'InteractiveStoryBlock',
    labels: { singular: story, plural: story },
    fields: [
      ...lead(),
      {
        name: 'mode',
        label: '展示方式',
        type: 'select',
        required: true,
        defaultValue: 'tabs',
        options: [
          ['timeline', '交互式时间轴'],
          ['tabs', '标签切换'],
          ['rail', '横向滚动'],
          ['accordion', '图片手风琴'],
          ['bento', '图片拼贴'],
          ['stack', '堆叠卡片'],
          ['disclosure', '展开技术说明'],
          ['navigation', '场景式导航'],
        ].map(([value, label]) => ({ value, label })),
      },
      {
        name: 'entries',
        type: 'array',
        label: '图文条目',
        required: true,
        minRows: 1,
        maxRows: 16,
        fields: [
          title('title', '条目标题'),
          { name: 'detail', type: 'textarea', required: true, localized: true, label: '正文' },
          {
            name: 'image',
            label: '配图',
            type: 'upload',
            relationTo: 'media',
            filterOptions: { mimeType: { like: 'image/' } },
          },
          {
            name: 'destination',
            label: '站内路径（不含语言前缀，例如 /products）',
            type: 'text',
            validate: (v: string | null | undefined) =>
              !v || /^\/(?!\/)[^\\\s]*$/.test(v) || '请填写以单个 / 开头的站内路径',
          },
        ],
        validate: (value, { siblingData }) => {
          const { mode } = siblingData as { mode?: string }
          if (!Array.isArray(value) || !value.length) return '请至少添加一个条目'
          if (mode === 'navigation' && value.some((row) => !(row && typeof row==='object' && 'destination' in row && row.destination)))
            return '场景式导航的每个条目都需要站内路径'
          if (
            ['navigation', 'bento', 'accordion', 'rail'].includes(mode ?? '') &&
            value.some((row) => !(row && typeof row==='object' && 'image' in row && row.image))
          )
            return '此展示方式需要为每个条目配图'
          return true
        },
      },
    ],
  },
  {
    slug: 'readingMetrics',
    interfaceName: 'ReadingMetricsBlock',
    labels: { singular: numbers, plural: numbers },
    fields: [
      ...lead(),
      title('source', '数据来源与核对范围（前台展示）'),
      {
        name: 'metrics',
        type: 'array',
        label: '数据项',
        minRows: 1,
        maxRows: 8,
        required: true,
        fields: [
          title('title', '指标名称'),
          { name: 'value', type: 'number', label: '已核实数值', min: 0, required: true },
          { name: 'unit', type: 'text', localized: true, label: '单位' },
        ],
      },
    ],
  },
]
