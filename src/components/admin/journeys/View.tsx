import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import { Editor } from './Editor'

export default function JourneysView(props: AdminViewServerProps) {
  const { req, visibleEntities, permissions, locale } = props.initPageResult
  if (!req.user) redirect('/admin/login?redirect=%2Fadmin%2Fjourneys')
  return (
    <DefaultTemplate
      {...props}
      req={req}
      permissions={permissions}
      locale={locale}
      visibleEntities={{
        collections: visibleEntities.collections,
        globals: visibleEntities.globals,
      }}
    >
      <Gutter>
        <Editor />
      </Gutter>
    </DefaultTemplate>
  )
}
