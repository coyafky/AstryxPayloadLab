import { Button } from '@astryxdesign/core/Button'
import { Collapsible } from '@astryxdesign/core/Collapsible'
import Link from 'next/link'

import { NavIcon } from '@/components/nav/NavIcon'
import type { HomeData } from '../homeData'
import { ArrowRight, CheckIcon } from './icons'

export function HomeAdvantages({ copy }: { copy: HomeData }) {
  return (
    <>
      {/* 5. Advantages */}
      <section
        data-testid="home-advantages"
        aria-labelledby="home-advantages-title"
        className="mt-16"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            {copy.advantages.eyebrow}
          </p>
          <h2
            id="home-advantages-title"
            className="mt-2 text-2xl font-semibold text-neutral-950 md:text-3xl"
          >
            {copy.advantages.title}
          </h2>
          <p className="mt-2 text-sm text-neutral-600">{copy.advantages.intro}</p>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {copy.advantages.items.map((item) => (
            <div key={item.title} className="rounded-2xl border border-neutral-200 bg-white p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100 text-neutral-800">
                <NavIcon name={item.icon} size={20} />
              </span>
              <h3 className="mt-3 text-sm font-semibold text-neutral-950">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{item.body}</p>
            </div>
          ))}
        </div>
      </section>{' '}
    </>
  )
}

export function HomeProcess({ copy }: { copy: HomeData }) {
  return (
    <>
      {/* 6. OEM/ODM process */}
      <section data-testid="home-process" aria-labelledby="home-process-title" className="mt-16">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            {copy.process.eyebrow}
          </p>
          <h2
            id="home-process-title"
            className="mt-2 text-2xl font-semibold text-neutral-950 md:text-3xl"
          >
            {copy.process.title}
          </h2>
          <p className="mt-2 text-sm text-neutral-600">{copy.process.intro}</p>
        </div>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {copy.process.steps.map((step, index) => (
            <li
              key={step.title}
              className="relative rounded-2xl border border-neutral-200 bg-neutral-50 p-5"
            >
              <span className="inline-flex h-7 items-center rounded-full border border-neutral-200 bg-white px-2.5 text-[11px] font-semibold text-neutral-600">
                {copy.process.stepLabel(index + 1)}
              </span>
              <h3 className="mt-3 text-sm font-semibold text-neutral-950">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>{' '}
    </>
  )
}

export function HomeApplications({ copy }: { copy: HomeData }) {
  return (
    <>
      {/* 7. Applications & industries */}
      <section
        data-testid="home-applications"
        aria-labelledby="home-applications-title"
        className="mt-16"
      >
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-6 md:p-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              {copy.applications.eyebrow}
            </p>
            <h2
              id="home-applications-title"
              className="mt-2 text-2xl font-semibold text-neutral-950 md:text-3xl"
            >
              {copy.applications.title}
            </h2>
            <p className="mt-2 text-sm text-neutral-600">{copy.applications.intro}</p>
          </div>
          <ul className="mt-6 flex flex-wrap gap-2">
            {copy.applications.items.map((item) => (
              <li
                key={item}
                className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-sm text-neutral-700"
              >
                <span className="text-neutral-400">
                  <CheckIcon />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>{' '}
    </>
  )
}

export function HomeCertifications({ copy }: { copy: HomeData }) {
  return (
    <>
      {/* 8. Certifications */}
      <section
        data-testid="home-certifications"
        aria-labelledby="home-certifications-title"
        className="mt-16"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            {copy.certifications.eyebrow}
          </p>
          <h2
            id="home-certifications-title"
            className="mt-2 text-2xl font-semibold text-neutral-950 md:text-3xl"
          >
            {copy.certifications.title}
          </h2>
          <p className="mt-2 text-sm text-neutral-600">{copy.certifications.intro}</p>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {copy.certifications.items.map((cert) => (
            <li
              key={cert.name}
              className="rounded-2xl border border-neutral-200 bg-white p-4 text-center"
            >
              <p className="text-sm font-semibold text-neutral-950">{cert.name}</p>
              <p className="mt-1 text-[11px] leading-snug text-neutral-500">{cert.note}</p>
            </li>
          ))}
        </ul>
      </section>{' '}
    </>
  )
}

export function HomeFaq({ copy }: { copy: HomeData }) {
  return (
    <>
      {/* 9. Buyer FAQ */}
      <section data-testid="home-faq" aria-labelledby="home-faq-title" className="mt-16">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            {copy.faq.eyebrow}
          </p>
          <h2
            id="home-faq-title"
            className="mt-2 text-2xl font-semibold text-neutral-950 md:text-3xl"
          >
            {copy.faq.title}
          </h2>
          <p className="mt-2 text-sm text-neutral-600">{copy.faq.intro}</p>
        </div>
        <div className="mt-6 divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-white px-4 md:px-6">
          {copy.faq.items.map((item, index) => (
            <div key={item.q} className="py-1">
              <Collapsible
                trigger={<span className="text-sm font-medium text-neutral-950">{item.q}</span>}
                defaultIsOpen={index === 0}
                data-testid={`home-faq-item-${index}`}
              >
                <p className="pb-3 text-sm leading-relaxed text-neutral-600">{item.a}</p>
              </Collapsible>
            </div>
          ))}
        </div>
      </section>{' '}
    </>
  )
}

export function HomeCta({ locale, copy }: { locale: string; copy: HomeData }) {
  return (
    <>
      {/* 10. Final CTA band */}
      <section
        data-testid="home-cta"
        className="mt-16 rounded-3xl border border-neutral-200 bg-neutral-50 p-8 md:p-12"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight text-neutral-950 md:text-3xl">
              {copy.cta.title}
            </h2>
            <p className="mt-3 text-sm text-neutral-600 md:text-base">{copy.cta.body}</p>
            <p className="mt-3 text-xs text-neutral-500">{copy.cta.note}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Button
              href={`/${locale}/rfq`}
              label={copy.cta.primary}
              variant="primary"
              data-testid="home-cta-rfq"
            />
            <Button
              href={`/${locale}/products`}
              label={copy.cta.secondary}
              variant="secondary"
              data-testid="home-cta-products"
            />
          </div>
        </div>
      </section>{' '}
    </>
  )
}
