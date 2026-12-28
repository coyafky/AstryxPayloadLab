// Offline orthographic triangle renderer for the fictional lab wheel. No runtime 3D dependency.
import sharp from 'sharp'
import { mkdir, writeFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
const dir = process.argv[2]
if (!dir) throw Error('Pass an empty output directory')
await mkdir(dir, { recursive: true })
const tau = Math.PI * 2,
  { sin, cos, round, min, max, abs } = Math
const silver = [196, 206, 219],
  dark = [54, 62, 74],
  metal = [162, 166, 174],
  black = [23, 27, 32]
function render(width, yaw, finish = silver, separation = null, pitch = 0.14, zoom = 1) {
  const height = width * 0.75,
    rgb = Buffer.alloc(width * height * 3),
    depth = new Float32Array(width * height).fill(-Infinity)
  const parts = separation !== null,
    scale = height * zoom * (parts ? 0.358 : 0.422),
    cx = width * (parts ? 0.321 : 0.5),
    cy = height * (parts ? 0.49 : 0.49)
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const shadow = Math.exp(
        -(((x - cx) / scale) ** 2 * 1.8 + ((y - cy) / scale - 1.028) ** 2 * 145),
      )
      const g = round(246 - (11 * y) / height - 65 * shadow),
        i = (y * width + x) * 3
      rgb[i] = g
      rgb[i + 1] = g + 1
      rgb[i + 2] = g + 3
    }
  function point(x, y, z) {
    const a = z * cos(yaw) - x * sin(yaw)
    return [
      cx + scale * (x * cos(yaw) + z * sin(yaw)),
      cy + scale * (a * sin(pitch) - y * cos(pitch)),
      a * cos(pitch) + y * sin(pitch),
    ]
  }
  function tri(a, b, c, color, light) {
    const u = b[0] - a[0],
      v = b[1] - a[1],
      w = c[0] - a[0],
      h = c[1] - a[1],
      det = u * h - v * w
    if (abs(det) < 0.00001) return
    const dz = b[2] - a[2],
      ez = c[2] - a[2]
    const nx = (scale * (v * ez - dz * h)) / det,
      ny = (scale * (dz * w - u * ez)) / det
    const nz = 1 / Math.hypot(nx, ny, 1),
      lx = nx * nz,
      ly = ny * nz
    const reflect = 2 * nz * (ly * 0.83 + lx * 0.46) + 0.25 * nz
    const lit =
      light *
      (0.27 +
        0.49 * nz +
        max(0, -ly * 0.45 - lx * 0.24) +
        0.42 * Math.exp(-((reflect + 0.42) ** 2) * 30) +
        0.2 * cos(11 * reflect) +
        0.28 * (1 - nz))
    const glint = 58 * Math.exp(-((reflect - 0.77) ** 2) * 90) * light
    const [r, g, bv] = color.map((ch) => min(255, max(0, round(ch * lit + glint))))
    const lo = max(0, Math.ceil(min(a[0], b[0], c[0]))),
      hi = min(width - 1, max(a[0], b[0], c[0])),
      end = min(height - 1, max(a[1], b[1], c[1]))
    for (let y = max(0, Math.ceil(min(a[1], b[1], c[1]))); y <= end; y++)
      for (let x = lo; x <= hi; x++) {
        const s = ((x - a[0]) * h - (y - a[1]) * w) / det,
          t = ((y - a[1]) * u - (x - a[0]) * v) / det
        if (s < -0.00001 || t < -0.00001 || s + t > 1.00001) continue
        const z = a[2] + s * dz + t * ez,
          i = y * width + x
        if (z <= depth[i]) continue
        depth[i] = z
        rgb[i * 3] = r
        rgb[i * 3 + 1] = g
        rgb[i * 3 + 2] = bv
      }
  }
  function quad(a, b, c, d, col, k = 1) {
    tri(a, b, c, col, k)
    tri(c, d, a, col, k)
  }
  function lathe(profile, col, x = 0, y = 0, n = 128) {
    for (let i = 0; i < n; i++) {
      const p = ([r, z], j) => point(x + r * cos((j * tau) / n), y + r * sin((j * tau) / n), z)
      for (let j = 1; j < profile.length; j++) {
        const q = profile[j - 1],
          r = profile[j]
        quad(p(q, i), p(q, i + 1), p(r, i + 1), p(r, i), col, r[2])
      }
    }
  }
  lathe(
    [
      [0.91, 0.39],
      [0.9, 0.32, 0.62],
      [0.9, -0.36, 0.48],
      [0.95, -0.39],
      [0.96, -0.43],
      [0.99, -0.43],
      [1, -0.41],
      [1, -0.375],
      [0.96, -0.36],
      [0.949, 0.31, 0.78],
      [0.975, 0.34],
      [0.98, 0.39],
      [0.91, 0.39],
    ],
    finish,
  )
  for (const z of [-0.35, 0.32, 0.375])
    lathe(
      [
        [0.966, z],
        [0.987, z + 0.01],
        [0.987, z + 0.022],
        [0.966, z + 0.03],
      ],
      finish,
    )
  lathe(
    [
      [0.915, 0.38],
      [0.941, 0.415, 0.65],
      [0.965, 0.42],
      [0.99, 0.409, 1.28],
      [0.994, 0.39],
      [0.98, 0.372],
    ],
    finish,
  )
  lathe(
    [
      [0.13, 0.31],
      [0.13, 0.055, 0.32],
      [0.295, 0.055, 0.61],
      [0.344, 0.214],
      [0.314, 0.31],
      [0.275, 0.32, 1.12],
      [0.13, 0.31],
    ],
    finish,
  )
  for (let i = 0; i < 10; i++) {
    const a = (i * tau) / 10
    for (const side of [-1, 1]) {
      const section = (r, offset, half, z) => {
        const f = (u, d) =>
          point(r * cos(a) - (offset + u) * sin(a), r * sin(a) + (offset + u) * cos(a), z + d)
        return [
          f(-half, -0.11),
          f(-half, -0.015),
          f(-half + 0.012, 0),
          f(0.002, 0.012),
          f(half - 0.012, 0),
          f(half, -0.018),
          f(half, -0.11),
        ]
      }
      const strip = [
        section(0.275, side * 0.034, 0.055, 0.301),
        section(0.44, side * 0.063, 0.046, 0.349),
        section(0.8, side * 0.148, 0.037, 0.384),
        section(0.925, side * 0.193, 0.051, 0.395),
      ]
      for (let k = 1; k < strip.length; k++)
        for (let j = 0; j < 7; j++) {
          const l = (j + 1) % 7
          quad(
            strip[k - 1][j],
            strip[k - 1][l],
            strip[k][l],
            strip[k][j],
            finish,
            [0.43, 0.78, 1.16, 0.87, 1.31, 0.58, 0.45][j],
          )
        }
    }
  }
  const d = separation || 0
  for (let i = 0; i < 5; i++) {
    const a = (tau * i) / 5 + Math.PI / 2,
      x = 0.212 * cos(a),
      y = 0.212 * sin(a)
    lathe(
      [
        [0, 0.323],
        [0.054, 0.323],
        [0.061, 0.33],
        [0.069, 0.321],
        [0.066, 0.3],
      ],
      black,
      x,
      y,
      32,
    )
    const z = 0.332 + d * 1.08
    lathe(
      [
        [0, z - 0.24],
        [0.029, z - 0.24],
        [0.029, z],
        [0.055, z],
        [0.055, z + 0.018],
        [0, z + 0.018],
      ],
      metal,
      x,
      y,
      24,
    )
    lathe(
      [
        [0.046, z + 0.015],
        [0.046, z + 0.08],
        [0.038, z + 0.09],
        [0, z + 0.09],
      ],
      metal,
      x,
      y,
      6,
    )
  }
  const z = 0.339 + d * 1.85
  lathe(
    [
      [0.123, 0.334],
      [0.123, 0.04, 0.29],
      [0.141, 0.045],
      [0.139, 0.336],
      [0.123, 0.334],
    ],
    dark,
  )
  lathe(
    [
      [0, z - 0.066],
      [0.116, z - 0.066],
      [0.116, z],
      [0.126, z],
      [0.126, z + 0.02],
      [0.11, z + 0.034],
      [0, z + 0.034],
    ],
    finish,
  )
  lathe(
    [
      [0, z + 0.035],
      [0.1, z + 0.035],
      [0.11, z + 0.029],
    ],
    black,
  )
  lathe(
    [
      [0.044, z + 0.037],
      [0.058, z + 0.037],
      [0.061, z + 0.035],
    ],
    metal,
    0,
    0,
    6,
  )
  return sharp(rgb, { raw: { width, height, channels: 3 } })
}
for (const [name, col] of [
  ['titanium', silver],
  ['copper', [182, 129, 82]],
  ['carbon', [76, 82, 93]],
])
  await render(1600, 0.57, col)
    .webp({ quality: 94 })
    .toFile(join(dir, name + '.webp'))
await render(1600, 0.16, silver, null, 0.03, 2.25)
  .webp({ quality: 94 })
  .toFile(join(dir, 'hub.webp'))
await render(1600, 0, silver, null, 0).webp({ quality: 95 }).toFile(join(dir, 'front.webp'))
for (const [name, cols, rows] of [
  ['spin', 8, 9],
  ['assembly', 6, 4],
]) {
  const layers = [],
    w = 720,
    h = w * 0.75
  for (let i = 0; i < cols * rows; i++) {
    const img =
      name === 'spin' ? render(w * 2, (tau * i) / 72) : render(w * 2, 1.01, silver, i / 23, 0.24)
    const input = await img.resize(w).png().toBuffer()
    layers.push({ input, left: (i % cols) * w, top: Math.floor(i / cols) * h })
    if (name === 'spin') await writeFile(join(dir, 'f' + i + '.png'), input)
  }
  await sharp({ create: { width: w * cols, height: h * rows, channels: 3, background: 'white' } })
    .composite(layers)
    .webp({ quality: 89 })
    .toFile(join(dir, name + '.webp'))
}
const video = spawnSync(
  'ffmpeg',
  [
    '-v',
    'error',
    '-y',
    '-framerate',
    '15',
    '-i',
    join(dir, 'f%d.png'),
    '-c:v',
    'libx264',
    '-crf',
    '16',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    join(dir, 'orbit.mp4'),
  ],
  { stdio: 'inherit' },
)
if (video.status !== 0) throw Error('ffmpeg failed')
