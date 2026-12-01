import { StatusLabel } from '@/shared/layout'
import { RUN_STATE_LABEL, runState } from '@/shared/runs'

import type { Conversion } from './types'
import { useConversionProgress } from './useConversionProgress'

/**
 * A running or paused conversion inside a file row, on one line: its state,
 * then the step it is on and how far the run has got. The row keeps its height
 * while the run moves.
 */
export function ConversionRowProgress({ token, conversion }: { token: string; conversion: Conversion }) {
  const progress = useConversionProgress(token, conversion)
  const state = runState(conversion.run.status.phase)
  const isPaused = state === 'paused'
  if (!progress) return <StatusLabel variant={isPaused ? 'neutral' : 'accent'} label={RUN_STATE_LABEL[state]} isPulsing={!isPaused} />

  const total = progress.stages.length
  const live = progress.stages.find((stage) => stage.state === 'current' || stage.state === 'paused')
  const done = progress.completedCount + (live?.progress ?? 0)
  const percent = total > 0 ? Math.round((done / total) * 100) : 0
  const where = live ? `${live.label} ${progress.completedCount + 1} of ${total}` : `${progress.completedCount} of ${total}`

  return (
    <StatusLabel
      variant={isPaused ? 'neutral' : 'accent'}
      label={RUN_STATE_LABEL[state]}
      detail={`${where} · ${percent}%`}
      isPulsing={!isPaused}
    />
  )
}
