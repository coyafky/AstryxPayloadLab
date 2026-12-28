import { validGridSize } from './frames'
import type { Block, Field } from 'payload'
import { adminLabel } from '@/utilities/adminLabels'

const text = (name: string, label: string): Field => ({
  type: 'text',
  name,
  label,
  localized: true,
  required: true,
})
const image = (name: string, label: string): Field => ({
  type: 'upload',
  name,
  label,
  relationTo: 'media',
  required: true,
  filterOptions: { mimeType: { like: 'image/' } },
})
const intro = (): Field[] => [
  text('heading', '章节标题'),
  { name: 'intro', type: 'textarea', localized: true, label: '操作提示' },
]
const axis = (name: string, label: string): Field => ({
  type: 'number',
  name,
  label,
  required: true,
  min: 0,
  max: 100,
  defaultValue: 50,
})
const hot = adminLabel('图片热点标注', 'Image hotspots', 'จุดบนภาพ', 'نقاط الصورة')
const compare = adminLabel('前后对比滑块', 'Image comparison', 'เปรียบเทียบภาพ', 'مقارنة الصور')
const studio = adminLabel('轮毂展示台', 'Wheel studio', 'สตูดิโอล้อ', 'استوديو العجلات')
const sheet = (name: string, label: string): Field => ({
  type: 'group',
  name,
  label,
  fields: [
    image('atlas', '序列拼图（从左到右，逐行排列）'),
    {
      type: 'row',
      fields: ['columns', 'rows'].map((key): Field => ({
        name: key,
        label: key === 'columns' ? '列数' : '行数',
        type: 'number',
        min: 1,
        max: 24,
        required: true,
        defaultValue: 6,
        validate: validGridSize,
      })),
    },
  ],
})
const studioBlock: Block = {
  slug: 'wheelStudio',
  interfaceName: 'WheelStudioBlock',
  labels: { singular: studio, plural: studio },
  fields: [
    ...intro(),
    sheet('spin', '360° 旋转'),
    sheet('assembly', '零件拆解'),
    {
      name: 'finishes',
      label: '配色',
      type: 'array',
      minRows: 1,
      required: true,
      fields: [
        text('title', '颜色名称'),
        image('photo', '对应实物图'),
        {
          name: 'tone',
          type: 'text',
          required: true,
          label: '色值（#RRGGBB）',
          validate: (v: string | null | undefined) =>
            /^#[a-f0-9]{6}$/i.test(v ?? '') || '请输入 #RRGGBB',
        },
      ],
    },
    {
      name: 'gallery',
      label: '细节图片与视频',
      type: 'array',
      fields: [
        text('title', '标题'),
        {
          name: 'asset',
          type: 'upload',
          relationTo: 'media',
          required: true,
          filterOptions: {
            or: [{ mimeType: { like: 'image/' } }, { mimeType: { like: 'video/' } }],
          },
        },
      ],
    },
    image('drawing', '尺寸底图'),
    {
      name: 'lines',
      label: '尺寸线（以左上角为原点，单位 %）',
      type: 'array',
      minRows: 1,
      required: true,
      fields: [
        text('title', '参数及数值'),
        {
          type: 'row',
          fields: [
            axis('x1', '起点 X'),
            axis('y1', '起点 Y'),
            axis('x2', '终点 X'),
            axis('y2', '终点 Y'),
          ],
        },
      ],
    },
    {
      name: 'scenes',
      type: 'array',
      label: '滚动特写',
      required: true,
      minRows: 2,
      fields: [
        text('title', '特写说明'),
        axis('frame', '旋转进度 %'),
        axis('x', '焦点 X %'),
        axis('y', '焦点 Y %'),
        { name: 'zoom', type: 'number', required: true, min: 1, max: 4, defaultValue: 1 },
      ],
    },
  ],
}

export const interactionBlocks: Block[] = [
  studioBlock,
  {
    slug: 'imageHotspots',
    interfaceName: 'ImageHotspotsBlock',
    labels: { singular: hot, plural: hot },
    fields: [
      ...intro(),
      image('image', '产品图'),
      {
        name: 'points',
        type: 'array',
        label: '热点（以原图左上角为原点）',
        required: true,
        minRows: 1,
        maxRows: 12,
        fields: [
          { type: 'row', fields: [axis('x', '水平 X %'), axis('y', '垂直 Y %')] },
          text('title', '标题'),
          { type: 'textarea', name: 'detail', label: '说明', localized: true, required: true },
        ],
      },
    ],
  },
  {
    slug: 'imageComparison',
    interfaceName: 'ImageComparisonBlock',
    labels: { singular: compare, plural: compare },
    fields: [
      ...intro(),
      image('before', '左图（使用相同构图与比例）'),
      text('beforeLabel', '左图名称'),
      image('after', '右图'),
      text('afterLabel', '右图名称'),
      axis('split', '初始分割位置 %'),
    ],
  },
]
