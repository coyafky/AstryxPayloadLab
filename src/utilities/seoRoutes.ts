import { locales } from './locales'

export const codeRoutes = [
  'products',
  'compare',
  'rfq',
  'search',
  'legal',
  'nav-lab',
  'astryx-lab',
  'home-lab',
]

export function alternates(path: string) {
  const [, prefix, ...rest] = path.split('/')
  if (!locales.some((l) => l === prefix)) return { canonical: path }
  const languages = Object.fromEntries(locales.map((l) => [l, ['', l, ...rest].join('/')]))
  return { canonical: path, languages: { ...languages, 'x-default': languages.en } }
}
