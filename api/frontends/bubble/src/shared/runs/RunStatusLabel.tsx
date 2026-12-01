import type { StatusDotVariant } from '@astryxdesign/core/StatusDot'

import { StatusLabel } from '@/shared/layout'

import { RUN_STATE_LABEL, runStateIntent, type RunState, type StatusIntent } from './runStatus'

const DOT_VARIANT: Record<StatusIntent, StatusDotVariant> = {
  neutral: 'neutral',
  info: 'accent',
  success: 'success',
  warning: 'warning',
  error: 'error',
}

/** A run's state, with the same word and dot for every workflow on every page. */
export function RunStatusLabel({ state }: { state: RunState }) {
  const intent = runStateIntent(state)
  return <StatusLabel variant={DOT_VARIANT[intent]} label={RUN_STATE_LABEL[state]} isPulsing={state === 'running'} />
}
