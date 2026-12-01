import { Fragment, type ReactNode } from 'react'

import { BreadcrumbItem, Breadcrumbs } from '@astryxdesign/core/Breadcrumbs'
import { HStack, StackItem, VStack } from '@astryxdesign/core/Layout'
import { Heading, Text } from '@astryxdesign/core/Text'

type PageHeaderProps = {
  /** The pages above this one, outermost first, as a trail above the title. Top-level pages have none. */
  trail?: { label: string; href: string }[]
  title: string
  /** One line of facts under the title, separated by bullets: a count, a state, a date. */
  meta?: ReactNode[]
  /** The page's actions, at the title's end. The primary one comes last. */
  actions?: ReactNode
}

/**
 * Every page's header, as the Astryx detail and table templates have it: the
 * trail back up, the title, one quiet line of facts, and the actions at the end.
 * The same anatomy on every page keeps the title in the same place.
 */
export function PageHeader({ trail = [], title, meta = [], actions }: PageHeaderProps) {
  const facts = meta.filter((item) => item != null && item !== false)
  return (
    <HStack gap={4} vAlign="start" wrap="wrap">
      <StackItem size="fill">
        <VStack gap={1}>
          {trail.length > 0 ? (
            <Breadcrumbs variant="supporting">
              {trail.map((page) => (
                <BreadcrumbItem key={page.href} href={page.href}>
                  {page.label}
                </BreadcrumbItem>
              ))}
              <BreadcrumbItem isCurrent>{title}</BreadcrumbItem>
            </Breadcrumbs>
          ) : null}
          <Heading level={1} maxLines={1}>
            {title}
          </Heading>
          {facts.length > 0 ? (
            <HStack gap={2} vAlign="center" wrap="wrap">
              {facts.map((item, index) => (
                <Fragment key={index}>
                  {index > 0 ? <Text color="secondary">·</Text> : null}
                  {item}
                </Fragment>
              ))}
            </HStack>
          ) : null}
        </VStack>
      </StackItem>
      {actions ? (
        <HStack gap={2} vAlign="center" wrap="wrap">
          {actions}
        </HStack>
      ) : null}
    </HStack>
  )
}
