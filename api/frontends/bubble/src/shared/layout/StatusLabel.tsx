import { HStack } from '@astryxdesign/core/Layout'
import { StatusDot, type StatusDotVariant } from '@astryxdesign/core/StatusDot'
import { Text } from '@astryxdesign/core/Text'

type StatusLabelProps = {
  /** The dot's meaning: success, accent (in progress), warning, error, or neutral. */
  variant: StatusDotVariant
  label: string
  /** Extra words after the label, quieter, such as the step a run is on. */
  detail?: string
  /** A live state (uploading, running): the dot pulses, and stills under reduced motion. */
  isPulsing?: boolean
}

/**
 * A status in a row or a list of facts: one dot and one line of text, the
 * same everywhere, so "Ready", "Running" and "Not converted" read alike.
 */
export function StatusLabel({ variant, label, detail, isPulsing = false }: StatusLabelProps) {
  return (
    <HStack gap={2} vAlign="center">
      <StatusDot variant={variant} label={label} isPulsing={isPulsing} />
      <Text maxLines={1}>
        {label}
        {detail ? <Text color="secondary">{` · ${detail}`}</Text> : null}
      </Text>
    </HStack>
  )
}
