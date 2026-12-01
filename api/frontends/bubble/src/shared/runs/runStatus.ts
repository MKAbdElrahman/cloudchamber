import type { RunPhase } from './types'

/**
 * Where a run stands, as a person reads it. The platform's phases map onto
 * these once, here; every page and every workflow shows the same six states.
 */
export type RunState = 'waiting' | 'running' | 'paused' | 'finished' | 'failed' | 'canceled'

/** What a state means, for its color and any banner. */
export type StatusIntent = 'success' | 'info' | 'warning' | 'error' | 'neutral'

export const RUN_STATE_LABEL: Record<RunState, string> = {
  waiting: 'Waiting',
  running: 'Running',
  paused: 'Paused',
  finished: 'Finished',
  failed: 'Failed',
  canceled: 'Canceled',
}

export function runState(phase: RunPhase): RunState {
  switch (phase) {
    case 'pending':
      return 'waiting'
    case 'succeeded':
      return 'finished'
    case 'terminated':
      return 'canceled'
    case 'running':
    case 'paused':
    case 'failed':
    case 'canceled':
      return phase
  }
}

export function runStateIntent(state: RunState): StatusIntent {
  switch (state) {
    case 'finished':
      return 'success'
    case 'running':
      return 'info'
    case 'failed':
      return 'error'
    case 'canceled':
      return 'warning'
    case 'waiting':
    case 'paused':
      return 'neutral'
  }
}
