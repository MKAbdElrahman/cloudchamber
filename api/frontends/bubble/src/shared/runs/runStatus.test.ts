import { describe, expect, it } from 'vitest'

import { RUN_STATE_LABEL, runState, runStateIntent } from './runStatus'

describe('runState', () => {
  it('reads each platform phase as one state a person sees', () => {
    expect(runState('pending')).toBe('waiting')
    expect(runState('running')).toBe('running')
    expect(runState('paused')).toBe('paused')
    expect(runState('succeeded')).toBe('finished')
    expect(runState('failed')).toBe('failed')
    expect(runState('canceled')).toBe('canceled')
    expect(runState('terminated')).toBe('canceled')
  })
})

describe('runStateIntent and labels', () => {
  it('gives each state one meaning and one word', () => {
    expect(runStateIntent('finished')).toBe('success')
    expect(runStateIntent('running')).toBe('info')
    expect(runStateIntent('waiting')).toBe('neutral')
    expect(runStateIntent('paused')).toBe('neutral')
    expect(runStateIntent('failed')).toBe('error')
    expect(runStateIntent('canceled')).toBe('warning')
    expect(RUN_STATE_LABEL.waiting).toBe('Waiting')
    expect(RUN_STATE_LABEL.finished).toBe('Finished')
  })
})
