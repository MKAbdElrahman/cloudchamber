import { HStack, VStack } from '@astryxdesign/core/Layout'
import { Heading, Text } from '@astryxdesign/core/Text'
import { RunSteps } from '@/shared/runs'

import type { ConversionProgress } from './conversionProgress'

/** A conversion's steps on the page: how many are done, then each step with its state and time. */
export function ConversionSteps({ progress, headingLevel = 2 }: { progress: ConversionProgress; headingLevel?: 2 | 3 }) {
  return (
    <VStack gap={3}>
      <HStack gap={2} vAlign="center">
        <Heading level={headingLevel}>Steps</Heading>
        <Text color="secondary">{`${progress.completedCount} of ${progress.stages.length} done`}</Text>
      </HStack>
      <RunSteps steps={progress.stages} label="Conversion steps" />
    </VStack>
  )
}
