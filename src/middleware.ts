import { NextResponse, type NextRequest } from 'next/server'

import { defaultLocale, isLocale } from './utilities/locales'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const segments = pathname.split('/').filter(Boolean)
  const first = segments[0]

  // Keep old lab URL working.
  if (first === 'astryx-lab') {
    const url = request.nextUrl.clone()
    url.pathname = `/${defaultLocale}/astryx-lab`
    return NextResponse.redirect(url)
  }

  // Route the legacy template search path to the localized Astryx search page.
  if (first === 'search') {
    const url = request.nextUrl.clone()
    url.pathname = `/${defaultLocale}/search`
    return NextResponse.redirect(url)
  }

  // Redirect site root to the default locale homepage.
  if (pathname === '/') {
    const url = request.nextUrl.clone()
    url.pathname = `/${defaultLocale}`
    return NextResponse.redirect(url)
  }

  const locale = isLocale(first) ? first : defaultLocale
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-locale', locale)
  const tags = new URLSearchParams()
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign']) {
    const value = request.nextUrl.searchParams.get(key)
    if (value && value.length <= 96) tags.set(key, value)
  }
  requestHeaders.set('x-buyer-utm', tags.toString())
  requestHeaders.set('x-buyer-path', isLocale(first) ? '/' + segments.slice(1).join('/') : pathname)
  const isSiteShell = isLocale(first)
  if (isSiteShell) {
    requestHeaders.set('x-astryx-shell', '1')
  }
  return NextResponse.next({ request: { headers: requestHeaders } })
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api|admin|next).*)'],
}
