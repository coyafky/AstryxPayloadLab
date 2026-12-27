import { Badge } from '@astryxdesign/core/Badge'
import { Button } from '@astryxdesign/core/Button'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { BrandMark } from '@/components/BrandMark'
import { LocaleFlag } from '@/components/LocaleFlag'
import { localeLabels, type Locale } from '@/utilities/locales'

import { ContactIcon, type ContactIconName } from './ContactIcon'
import { FooterLinkGroups } from './FooterLinkGroups'
import type { SiteFooterData } from '@/globals/siteData'

function ContactRow({
  icon,
  label,
  testId,
  children,
}: {
  icon: ContactIconName
  label: string
  testId: string
  children: ReactNode
}) {
  return (
    <div className="flex items-start gap-3" data-testid={testId}>
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-700">
        <ContactIcon name={icon} />
      </span>
      <div className="min-w-0">
        <dt className="text-xs text-neutral-500">{label}</dt>
        <dd className="mt-0.5 text-sm">{children}</dd>
      </div>
    </div>
  )
}

export function SiteFooter({ locale,data }: { locale: Locale; data: SiteFooterData }) {
  const year = new Date().getFullYear()

  return (
    <footer
      data-testid="site-footer"
      className="mt-auto border-t border-neutral-200 bg-neutral-50 text-neutral-900"
    >
      {/* Primary conversion band: B2B buyers get one more RFQ opportunity. */}
      <div className="border-b border-neutral-200 bg-white">
        <div className="container flex flex-col gap-6 py-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              {data.cta.eyebrow}
            </p>
            <h2 className="mt-2 text-2xl font-semibold md:text-3xl">{data.cta.heading}</h2>
            <p className="mt-3 text-sm text-neutral-600 md:text-base">{data.cta.body}</p>
            <p className="mt-3 text-xs text-neutral-500">{data.cta.replyNote}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Button
              href={data.quoteHref}
              label={data.cta.primary}
              variant="primary"
              data-testid="footer-rfq-cta"
            />
            {data.cta.secondary && <Button
              href={data.cta.secondaryHref}
              label={data.cta.secondary}
              variant="secondary"
              data-testid="footer-catalog-cta"
            />}
          </div>
        </div>
      </div>

      <div className="container py-12">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1.65fr)_minmax(0,1.05fr)] lg:gap-12">
          {/* Left column: logo, brand, sales contact */}
          <div className="min-w-0" data-testid="footer-brand-column">
            <Link
              href={data.brand.href}
              aria-label={data.brand.name}
              className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <BrandMark size="lg" logo={data.brand.logo} />
              <span>
                <span className="block text-lg font-semibold leading-tight">{data.brand.name}</span>
                <span className="block text-xs text-neutral-500">{data.brand.tagline}</span>
              </span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-600">
              {data.brand.description}
            </p>

            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                {data.brand.standardsLabel}
              </p>
              <div className="mt-2 flex flex-wrap gap-2" data-testid="footer-certifications">
                {data.brand.standards.map(item => <Badge key={item.id ?? item.label} label={item.label} />)}
              </div>
            </div>

            <div className="mt-8">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                {data.contact.title}
              </h2>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <ContactRow icon="mail" label={data.contact.emailLabel} testId="footer-contact-email">
                  <a
                    href={`mailto:${data.contact.email}`}
                    className="underline underline-offset-4 hover:text-neutral-950"
                  >
                    {data.contact.email}
                  </a>
                </ContactRow>
                <ContactRow icon="phone" label={data.contact.phoneLabel} testId="footer-contact-phone">
                  <a
                    href={`tel:${data.contact.phone.replace(/[^+\d]/g, '')}`}
                    className="underline underline-offset-4 hover:text-neutral-950"
                  >
                    {data.contact.phone}
                  </a>
                </ContactRow>
                <ContactRow icon="pin" label={data.contact.addressLabel} testId="footer-contact-address">
                  <span className="text-neutral-700">{data.contact.address}</span>
                </ContactRow>
                <ContactRow icon="clock" label={data.contact.hoursLabel} testId="footer-contact-hours">
                  <span className="text-neutral-700">{data.contact.hours}</span>
                </ContactRow>
              </dl>
            </div>
          </div>

          {/* Middle column: product / factory / resource link groups */}
          <div className="min-w-0" data-testid="footer-links-column">
            <FooterLinkGroups groups={data.groups} ariaLabel={data.groupsLabel} />
          </div>

          {/* Right column: external channels */}
          <aside
            className="min-w-0"
            aria-labelledby="footer-external-heading"
            data-testid="footer-external-column"
          >
            <h2
              id="footer-external-heading"
              className="text-xs font-semibold uppercase tracking-wider text-neutral-500"
            >
              {data.external.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">{data.external.note}</p>
            <ul className="mt-4 flex flex-col gap-2" data-testid="footer-external-links">
              {data.external.channels.map((channel) => (
                <li key={channel.id}>
                  <a
                    href={channel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${channel.label} — ${channel.description} (${data.external.opensInNewTab})`}
                    data-testid={`footer-external-${channel.id}`}
                    className="group -mx-2 flex items-start gap-3 rounded-xl border border-transparent p-2 transition hover:border-neutral-200 hover:bg-white"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white">
                      <img
                        src={channel.icon}
                        alt=""
                        aria-hidden="true"
                        width={20}
                        height={20}
                        className="h-5 w-5 shrink-0 object-contain"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 text-sm font-medium text-neutral-800 transition group-hover:text-neutral-950">
                        {channel.label}
                        <span aria-hidden="true" className="text-xs text-neutral-500 transition group-hover:text-neutral-900">
                          ↗
                        </span>
                      </span>
                      <span className="mt-0.5 block text-xs leading-snug text-neutral-500">
                        {channel.description}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>

      <div className="border-t border-neutral-200">
        <div className="container flex flex-col gap-4 py-6 md:flex-row md:items-center md:justify-between">
          <p className="max-w-2xl text-xs leading-relaxed text-neutral-500">
            © {year} {data.company} · {data.legal.note}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3 text-xs">
            <nav
              aria-label={data.legal.label}
              data-testid="footer-legal-links"
              className="flex flex-wrap items-center gap-x-4 gap-y-2 text-neutral-600"
            >
              {data.legal.links.map(link => <Link key={link.href + link.label} href={link.href} className="underline-offset-4 hover:underline">{link.label}</Link>)}
            </nav>
            <span
              data-testid="footer-locale-indicator"
              className="inline-flex items-center gap-1.5 border-s border-neutral-300 ps-4 text-neutral-600"
            >
              <LocaleFlag locale={locale} />
              <span>{localeLabels[locale]}</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
