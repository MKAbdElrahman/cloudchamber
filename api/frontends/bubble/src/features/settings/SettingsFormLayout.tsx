import type { ReactNode } from 'react'

import { Grid } from '@astryxdesign/core/Grid'
import { VStack } from '@astryxdesign/core/Layout'
import { ListItem } from '@astryxdesign/core/List'
import { Heading, Text } from '@astryxdesign/core/Text'

/**
 * One settings section, as the Astryx settings template lays it out: the
 * heading, with its controls beside it. The two stack on a narrow screen.
 */
export function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Grid columns={{ minWidth: 320, max: 3 }} gap={10}>
      <Heading level={3} accessibilityLevel={2}>
        {title}
      </Heading>
      <VStack gap={4}>{children}</VStack>
    </Grid>
  )
}

/** One settings row: a title, its value or note below, and an optional control at the end. */
export function SettingsRow({
  title,
  description,
  control,
}: {
  title: string
  /** Plain text is shown as supporting text. Pass a node for a timestamp or a placeholder. */
  description?: ReactNode
  control?: ReactNode
}) {
  return (
    <ListItem
      label={title}
      description={typeof description === 'string' ? <Text type="supporting">{description}</Text> : description}
      align="first-line"
      endContent={control}
    />
  )
}
