import type { ReactNode } from 'react'

import { VStack } from '@astryxdesign/core/Layout'
import { List, ListItem } from '@astryxdesign/core/List'
import { Card } from '@astryxdesign/core/Card'
import { Heading, Text } from '@astryxdesign/core/Text'

/**
 * One group of settings, as the settings of a phone or a desktop group them:
 * a quiet heading, then its rows together on one soft surface, a line between
 * them.
 */
export function SettingsGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <VStack gap={3}>
      <Heading level={4} accessibilityLevel={2} color="secondary">
        {title}
      </Heading>
      <Card variant="muted" padding={0}>
        <List density="spacious" hasDividers aria-label={title}>
          {children}
        </List>
      </Card>
    </VStack>
  )
}

/** One setting: its name at the start, and its control or its value at the end of the same row. */
export function SettingsRow({
  title,
  start,
  description,
  end,
}: {
  title: string
  /** Before the name: an avatar or an icon. */
  start?: ReactNode
  /** A quiet line under the name. */
  description?: string
  /** The control that changes it, or the value it has. Plain text is shown quietly. */
  end?: ReactNode
}) {
  return (
    <ListItem
      label={title}
      startContent={start}
      description={description}
      endContent={typeof end === 'string' ? <Text color="secondary">{end}</Text> : end}
    />
  )
}
