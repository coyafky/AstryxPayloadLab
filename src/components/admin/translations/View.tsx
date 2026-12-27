import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import { Editor } from './Editor'

export default function TranslationView(props: AdminViewServerProps) {
  const { req, visibleEntities, permissions, locale } = props.initPageResult
  if (!req.user) return null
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
