import type { ReactNode } from 'react'

import type { NavIconName } from './navData'

const paths: Record<NavIconName, ReactNode> = {
  pump: (
    <>
      <circle cx="10" cy="12" r="5" />
      <path d="M15 12h6M10 7V4M3 12h2" />
    </>
  ),
  valve: (
    <>
      <path d="M4 7h16M7 7v10M17 7v10M7 12h10M12 4v3M12 17v3" />
    </>
  ),
  motor: (
    <>
      <rect x="4" y="8" width="12" height="10" rx="2" />
      <path d="M16 11h4v4h-4M8 8V5h4v3M8 18v2M12 18v2" />
    </>
  ),
  custom: (
    <>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
      <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
    </>
  ),
  factory: (
    <>
      <path d="M3 21V10l6 3V9l6 3V8l6 4v9H3zM7 21v-4h3v4M14 21v-4h3v4" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  test: (
    <>
      <path d="M9 3h6M10 3v6l-5 9a2 2 0 001.8 3h10.4A2 2 0 0019 18l-5-9V3" />
      <path d="M8 15h8" />
    </>
  ),
  rnd: (
    <>
      <path d="M4 20l4-1 10-10-3-3L5 16l-1 4z" />
      <path d="M13 8l3 3M7 17l1 1" />
    </>
  ),
  shipping: (
    <>
      <path d="M3 16l2-6h14l2 6M6 10V6h7v4M3 16h18v3H3z" />
      <path d="M7 19v2M17 19v2" />
    </>
  ),
  case: (
    <>
      <rect x="4" y="7" width="16" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M4 12h16" />
    </>
  ),
  faq: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.6 2.6 0 115 1c0 1.5-2.5 1.8-2.5 3.5M12 17h.01" />
    </>
  ),
  quote: (
    <>
      <path d="M5 4h14v16H5zM8 8h8M8 12h8M8 16h5" />
    </>
  ),
}

export function NavIcon({ name, size = 18 }: { name: NavIconName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  )
}
