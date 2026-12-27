'use client'

import { Collapsible } from '@astryxdesign/core/Collapsible'
import Link from 'next/link'
import { useEffect, useState } from 'react'

import type { SiteFooterData } from '@/globals/siteData'
type FooterGroup = SiteFooterData['groups'][number]

type FooterLinkGroupsProps = {
  groups: FooterGroup[]
  ariaLabel: string
}

function LinkList({ links }: { links: FooterGroup['links'] }) {
  return (
    <ul className="mt-3 space-y-2.5 md:mt-4">
      {links.map((link) => (
        <li key={`${link.href}-${link.label}`}>
          <Link
            href={link.href}
            className="text-sm text-neutral-700 underline-offset-4 transition hover:text-neutral-950 hover:underline"
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function FooterLinkGroups({ groups, ariaLabel }: FooterLinkGroupsProps) {
  // Default to the desktop columns during SSR and the first client render so
  // hydration matches. After mount, switch to Astryx Collapsible rows below
  // the md breakpoint (768px).
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)')
    const sync = () => setIsMobile(query.matches)
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [])

  return (
    <nav aria-label={ariaLabel} className="grid gap-0 md:grid-cols-3 md:gap-8" data-testid="footer-groups">
      {groups.map((group) => (
        <div
          key={group.id}
          data-testid={`footer-group-${group.id}`}
          className={
            isMobile
              ? 'border-b border-neutral-200 py-1 last:border-b-0'
              : 'min-w-0'
          }
        >
          {isMobile ? (
            <Collapsible
              trigger={<span className="text-sm font-semibold text-neutral-900">{group.title}</span>}
              defaultIsOpen={false}
              data-testid={`footer-collapsible-${group.id}`}
            >
              <div className="pb-4">
                <LinkList links={group.links} />
              </div>
            </Collapsible>
          ) : (
            <>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                {group.title}
              </h2>
              <LinkList links={group.links} />
            </>
          )}
        </div>
      ))}
    </nav>
  )
}
