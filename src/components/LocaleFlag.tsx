import type { Locale } from '@/utilities/locales'

// Flag SVGs from theSVG (github.com/glincker/thesvg, MIT):
// public/icons/flag-{gb,cn,th,sa}/default.svg. Flags are decorative:
// surrounding controls always carry a visible text language label.
export const localeFlagSrc: Record<Locale, string> = {
  en: '/flags/gb.svg',
  zh: '/flags/cn.svg',
  th: '/flags/th.svg',
  ar: '/flags/sa.svg',
}

export function LocaleFlag({ locale }: { locale: Locale }) {
  return (
    <img
      src={localeFlagSrc[locale]}
      alt=""
      aria-hidden="true"
      width={20}
      height={15}
      className="block h-[15px] w-5 shrink-0 rounded-[2px] object-cover shadow-[0_0_0_1px_rgba(0,0,0,0.08)]"
    />
  )
}
