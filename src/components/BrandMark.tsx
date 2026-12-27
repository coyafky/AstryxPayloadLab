import Image from 'next/image'

export function BrandMark({ size = 'md', logo }: { size?: 'md' | 'lg'; logo?: string | null }) {
  const box = size === 'lg' ? 'h-10 w-10 rounded-xl' : 'h-8 w-8 rounded-lg'
  if (logo) return <Image src={logo} alt="" width={40} height={40} className={box + ' object-contain'} unoptimized />
  const icon = size === 'lg' ? 24 : 20

  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center bg-neutral-900 text-white ${box}`}
    >
      <svg
        width={icon}
        height={icon}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      >
        <circle cx="12" cy="12" r="7.25" />
        <ellipse cx="12" cy="12" rx="3.4" ry="7.25" />
        <path d="M4.75 12h14.5" />
      </svg>
    </span>
  )
}
