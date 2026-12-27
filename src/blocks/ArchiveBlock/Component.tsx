import type { Post, ArchiveBlock as ArchiveBlockProps } from '@/payload-types'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import React from 'react'
import { PageText } from '@/components/pages/PageContent'
import { VStack } from '@astryxdesign/core/Layout'
import { Grid } from '@astryxdesign/core/Grid'
import { Link } from '@astryxdesign/core/Link'
import { Text } from '@astryxdesign/core/Text'
import { Media } from '@/components/Media'
import type { Locale } from '@/utilities/locales'

export const ArchiveBlock: React.FC<
  ArchiveBlockProps & {
    locale: Locale
  }
> = async (props) => {
  const {
    locale,
    categories,
    introContent,
    limit: limitFromProps,
    populateBy,
    selectedDocs,
  } = props

  const limit = limitFromProps || 3

  let posts: Post[] = []

  if (populateBy === 'collection') {
    const payload = await getPayload({ config: configPromise })

    const flattenedCategories = categories?.map((category) => {
      if (typeof category === 'object') return category.id
      else return category
    })

    const fetchedPosts = await payload.find({
      collection: 'posts',
      depth: 1,
      overrideAccess: false,
      sort: '-publishedAt',
      limit,
      ...(flattenedCategories && flattenedCategories.length > 0
        ? {
            where: {
              categories: {
                in: flattenedCategories,
              },
            },
          }
        : {}),
    })

    posts = fetchedPosts.docs
  } else {
    posts =
      selectedDocs?.flatMap(({ value }) => (typeof value === 'object' && value ? [value] : [])) ??
      []
  }

  return (
    <VStack as="section" gap={5}>
      <PageText data={introContent} locale={locale} />
      <Grid columns={{ minWidth: 260, max: 3 }} gap={6}>
        {posts.map((post) => {
          const image = post.meta?.image ?? post.heroImage
          return (
            <VStack key={post.id} gap={3}>
              {image && typeof image === 'object' && (
                <Media
                  resource={image}
                  htmlElement={null}
                  imgClassName="aspect-video w-full object-cover rounded-xl"
                />
              )}
              <Link href={'/posts/' + post.slug} type="large" color="primary">
                {post.title}
              </Link>
              {post.meta?.description && (
                <Text as="p" color="secondary">
                  {post.meta.description}
                </Text>
              )}
            </VStack>
          )
        })}
      </Grid>
    </VStack>
  )
}
