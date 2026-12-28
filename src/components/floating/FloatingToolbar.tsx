'use client'
import { OptionsProvider } from '../mobile/PanelContext'
import { useMobile } from '../mobile/Sheet'

import { useEffect, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { IconButton } from '@astryxdesign/core/IconButton'
import { Button } from '@astryxdesign/core/Button'
import { Icon } from '@astryxdesign/core/Icon'
import { Drawer } from '@astryxdesign/core/Drawer'
import { Sheet as BottomSheet } from '../mobile/Sheet'
import { Dock } from '../mobile/Dock'
import { labels } from '../mobile/copy'
import { skuSummary } from '@/domain/procurement/wheelSku'
import { Heading, Text } from '@astryxdesign/core/Text'
import { HStack, VStack } from '@astryxdesign/core/Layout'
import {
  ArrowUp,
  Mail,
  MessageCircle,
  QrCode,
  ClipboardList,
  ExternalLink,
  X,
  MessagesSquare,
  Copy,
} from 'lucide-react'
import type { FloatingTool } from '@/payload-types'
import type { Locale } from '@/utilities/locales'
import { siteHref } from '@/utilities/siteHref'
import { rfqCopy } from '@/components/rfq/copy'
import { Back, CopyAction } from '@/components/feedback/Actions'
import { feedback } from '@/components/feedback/words'
import { SetProduct } from './ProductContext'
import { chatLink, copy, route, visible, type ProductContext, type Tool } from './tools'

const QR = dynamic(() => import('qrcode.react').then((m) => m.QRCodeSVG))
const Quote = dynamic(() => import('@/components/rfq/RfqForm').then((m) => m.RfqForm))
const icons = {
  whatsapp: MessageCircle,
  email: Mail,
  qrCode: QrCode,
  quickQuote: ClipboardList,
  backToTop: ArrowUp,
  customLink: ExternalLink,
}
type Props = { locale: Locale; config: FloatingTool; phone: string; email: string }

export function FloatingToolbar({ children, ...props }: Props & { children: ReactNode }) {
  const [product, setProduct] = useState<ProductContext | null>(null)
  const pathname = usePathname()
  return (
    <OptionsProvider>
      <SetProduct.Provider value={setProduct}>
        {children}
        <Back locale={props.locale} />
        <Tools key={pathname} {...props} pathname={pathname} product={product} />
      </SetProduct.Provider>
    </OptionsProvider>
  )
}

function Tools({
  config,
  locale,
  phone,
  email,
  product,
  pathname,
}: Props & { product: ProductContext | null; pathname: string }) {
  const mobile = useMobile()
  const [collapsed, setCollapsed] = useState(false)
  const [panel, setPanel] = useState<Tool | 'menu' | null>(null)
  const [status, setStatus] = useState('')
  const [origin, setOrigin] = useState('')
  useEffect(() => {
    setOrigin(window.location.origin)
  }, [])
  const path = route(pathname)
  const dock = (contact?: () => void) =>
    mobile && pathname.startsWith('/' + locale) ? (
      <Dock locale={locale} path={path} product={product} contact={contact} />
    ) : null
  if (!origin || !visible(config, path, mobile)) return dock()
  const url =
    origin + pathname + (product?.sku ? '?sku=' + encodeURIComponent(product.sku.code) : '')
  const t = copy[locale]
  const title = config.label || t.title
  const label = (tool: Tool) => tool.label || t[tool.blockType]
  const whatsapp = (settings?: { phone?: string | null; message?: string | null }) =>
    chatLink(settings?.phone || phone, locale, url, product, settings?.message)
  const tools =
    config.tools?.filter((tool) => {
      if (!tool.enabled || tool.device === (mobile ? 'desktop' : 'mobile')) return false
      if (tool.blockType === 'whatsapp') return !!whatsapp(tool)
      if (tool.blockType === 'email') return !!(tool.address || email)
      if (tool.blockType === 'quickQuote') return path !== '/rfq' && path !== '/rfq/basket'
      if (tool.blockType === 'qrCode') {
        if (tool.source === 'image') return typeof tool.image === 'object' && !!tool.image?.url
        if (tool.source === 'whatsapp') return !!whatsapp(tool.chat)
        if (tool.source === 'link') return !!tool.href
      }
      return true
    }) ?? []
  if (!tools.length) return dock()
  const m = labels[locale]
  const priority = (tool: Tool) =>
    locale === 'th' && tool.blockType === 'customLink' && /line\.me|lin\.ee/i.test(tool.href || '')
      ? 0
      : tool.blockType === 'whatsapp'
        ? 1
        : tool.blockType === 'quickQuote'
          ? 2
          : 3
  if (mobile) tools.sort((a, b) => priority(a) - priority(b))
  const request = [
    t.hello,
    product?.name,
    product?.sku && product.sku.code + ' · ' + skuSummary(product.sku, locale),
    product && t.qty + ' · ' + product.quantity,
    url,
  ]
    .filter(Boolean)
    .join('\n')
  const close = () => {
    setPanel(null)
    setStatus('')
  }
  const open = (tool: Tool) => {
    if (tool.blockType === 'backToTop') {
      close()
      window.scrollTo({
        top: 0,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      })
    } else setPanel(tool)
  }
  const action = (tool: Tool, index: number) => {
    const href =
      tool.blockType === 'whatsapp'
        ? whatsapp(tool)
        : tool.blockType === 'customLink'
          ? siteHref(tool.href, locale)
          : undefined
    const props = {
      label: label(tool),
      icon: <Icon icon={icons[tool.blockType]} />,
      href,
      target: href && (tool.blockType !== 'customLink' || tool.newTab) ? '_blank' : undefined,
      onClick: href ? close : () => open(tool),
      'data-testid': 'floating-' + tool.blockType,
    }
    return mobile ? (
      <Button
        key={tool.id ?? index}
        {...props}
        size="lg"
        variant={index === 0 ? 'primary' : 'secondary'}
      />
    ) : (
      <IconButton
        key={tool.id ?? index}
        {...props}
        tooltip={label(tool)}
        size="lg"
        variant={index === 0 ? 'primary' : 'ghost'}
      />
    )
  }
  const active = panel === 'menu' ? null : panel
  const heading = active ? label(active) : title
  function content(tool: Tool) {
    switch (tool.blockType) {
      case 'email': {
        const address = tool.address || email
        const subject = tool.subject || product?.name || t.quickQuote
        return (
          <VStack gap={4}>
            <Text as="p" type="large">
              <bdi className="break-all">{address}</bdi>
            </Text>
            <Button
              label={t.send}
              variant="primary"
              href={
                'mailto:' +
                address +
                '?subject=' +
                encodeURIComponent(subject) +
                '&body=' +
                encodeURIComponent(request)
              }
            />
            <Button
              label={t.copy}
              icon={<Icon icon={Copy} />}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(address)
                  setStatus(t.copied)
                } catch {
                  setStatus(t.failed)
                }
              }}
            />
            {phone && (
              <CopyAction value={phone} label={feedback[locale].copyPhone} locale={locale} />
            )}
            {status && <output>{status}</output>}
          </VStack>
        )
      }
      case 'qrCode': {
        const image =
          tool.source === 'image' && typeof tool.image === 'object' ? tool.image?.url : null
        const value =
          tool.source === 'whatsapp'
            ? whatsapp(tool.chat)
            : tool.source === 'link' && tool.href
              ? new URL(siteHref(tool.href, locale), origin).href
              : url
        return (
          <VStack gap={4} hAlign="center">
            {image ? (
              <Image
                src={image}
                alt={label(tool)}
                width={240}
                height={240}
                unoptimized
                className="max-w-full object-contain"
              />
            ) : value.length <= 2000 ? (
              <QR
                value={value}
                title={label(tool)}
                size={240}
                marginSize={4}
                className="max-w-full h-auto"
              />
            ) : (
              <Text>{t.long}</Text>
            )}
            <Text color="secondary">{tool.caption || t.scan}</Text>
            {!image && (
              <Button
                label={tool.source === 'whatsapp' ? t.whatsapp : t.open}
                href={value}
                target="_blank"
              />
            )}
          </VStack>
        )
      }
      case 'quickQuote':
        return (
          <>
            {product && (
              <Text type="large">
                {product.name} {product.sku?.code} · {product.quantity}
              </Text>
            )}
            <Quote
              locale={locale}
              copy={rfqCopy[locale]}
              product={product}
              initialQuantity={product?.quantity}
            />
          </>
        )
    }
  }
  const body = (
    <VStack gap={5}>
      <HStack vAlign="center" hAlign="between" gap={3}>
        <Heading level={2}>{heading}</Heading>
        <IconButton label={t.close} icon={<Icon icon={X} />} variant="ghost" onClick={close} />
      </HStack>
      {active ? (
        content(active)
      ) : panel === 'menu' ? (
        <>
          {product && (
            <section className="grid gap-2 rounded-xl bg-neutral-100 p-4 text-sm">
              <strong>
                {product.name} · {t.qty} {product.quantity}
              </strong>
              {product.sku && (
                <bdi>
                  {product.sku.code} · {skuSummary(product.sku, locale)}
                </bdi>
              )}
              <CopyAction label={m.copy} value={request} locale={locale} />
            </section>
          )}
          {tools.map(action)}
        </>
      ) : null}
    </VStack>
  )
  const side = config.position === 'left' ? 'left-4' : 'right-4'
  const compact = mobile || collapsed
  const positioning = mobile
    ? path === '/products'
      ? 'bottom-32'
      : 'bottom-6'
    : 'top-1/2 -translate-y-1/2'
  const sheet = {
    label: heading,
    isOpen: !!panel,
    onOpenChange: (v: boolean) => {
      if (!v) close()
    },
  }
  return (
    <>
      {mobile && path !== '/rfq' ? (
        dock(() => setPanel('menu'))
      ) : (
        <aside
          aria-label={title}
          data-testid="floating-tools"
          className={`fixed z-30 ${side} ${positioning}`}
        >
          {compact ? (
            <IconButton
              label={title}
              tooltip={mobile ? undefined : title}
              icon={<Icon icon={MessagesSquare} />}
              variant="primary"
              size="lg"
              elevation="high"
              onClick={() => (mobile ? setPanel('menu') : setCollapsed(false))}
            />
          ) : (
            <VStack
              padding={1}
              gap={1}
              className="max-h-screen overflow-y-auto rounded-full bg-white shadow-lg ring-1 ring-neutral-200"
            >
              {tools.map(action)}
              <IconButton
                label={t.collapse}
                tooltip={t.collapse}
                icon={<Icon icon={X} />}
                variant="ghost"
                size="lg"
                onClick={() => setCollapsed(true)}
              />
            </VStack>
          )}
        </aside>
      )}
      {mobile ? (
        <BottomSheet compact={active?.blockType !== 'quickQuote'} {...sheet} padding={5}>
          {body}
        </BottomSheet>
      ) : (
        <Drawer
          {...sheet}
          width={active?.blockType === 'quickQuote' ? 560 : 380}
          padding={6}
          side={(config.position === 'left') !== (locale === 'ar') ? 'start' : 'end'}
        >
          {body}
        </Drawer>
      )}
    </>
  )
}
