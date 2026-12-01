import { describe, expect, it } from 'vitest'

import { formatDuration, spanMs } from './duration'

describe('formatDuration', () => {
  it('reads short spans in tenths of a second', () => {
    expect(formatDuration(400)).toBe('0.4 s')
    expect(formatDuration(0)).toBe('<0.1 s')
    expect(formatDuration(40)).toBe('<0.1 s')
  })

  it('rounds to whole seconds under a minute', () => {
    expect(formatDuration(12_400)).toBe('12 s')
  })

  it('reads minutes and seconds, then hours and minutes', () => {
    expect(formatDuration(192_000)).toBe('3 min 12 s')
    expect(formatDuration(120_000)).toBe('2 min')
    expect(formatDuration(3_840_000)).toBe('1 h 4 min')
  })
})

describe('spanMs', () => {
  it('measures between two timestamps', () => {
    expect(spanMs('2026-11-30T10:00:00Z', '2026-11-30T10:00:12Z')).toBe(12_000)
  })

  it('gives nothing for a missing, unreadable or backwards span', () => {
    expect(spanMs('', '2026-11-30T10:00:12Z')).toBeUndefined()
    expect(spanMs('2026-11-30T10:00:00Z', undefined)).toBeUndefined()
    expect(spanMs('nope', '2026-11-30T10:00:12Z')).toBeUndefined()
    expect(spanMs('2026-11-30T10:00:12Z', '2026-11-30T10:00:00Z')).toBeUndefined()
  })
})
