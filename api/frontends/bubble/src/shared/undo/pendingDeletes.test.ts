import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { createPendingDeletes } from './pendingDeletes'

const WINDOW = 6000

/** A request the test settles by hand. */
function deferred() {
  let resolve!: () => void
  let reject!: (error: Error) => void
  const promise = new Promise<void>((done, fail) => {
    resolve = done
    reject = fail
  })
  return { promise, resolve, reject }
}

describe('createPendingDeletes', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('hides an id as soon as it is scheduled, and sends nothing yet', () => {
    const pending = createPendingDeletes(WINDOW)
    const send = vi.fn(async () => undefined)
    pending.schedule('a', { send })
    vi.advanceTimersByTime(WINDOW - 1)
    expect(pending.ids().has('a')).toBe(true)
    expect(send).not.toHaveBeenCalled()
  })

  it('sends on its own when the undo window closes, whatever the toast is doing', async () => {
    const pending = createPendingDeletes(WINDOW)
    const send = vi.fn(async () => undefined)
    const onSent = vi.fn()
    pending.schedule('a', { send, onSent })
    await vi.advanceTimersByTimeAsync(WINDOW)
    expect(send).toHaveBeenCalledOnce()
    expect(onSent).toHaveBeenCalledOnce()
    expect(pending.ids().size).toBe(0)
  })

  it('undo restores it, says so, and never sends', async () => {
    const pending = createPendingDeletes(WINDOW)
    const send = vi.fn(async () => undefined)
    pending.schedule('a', { send })
    expect(pending.undo('a')).toBe(true)
    await vi.advanceTimersByTimeAsync(WINDOW * 2)
    await pending.commit('a')
    expect(send).not.toHaveBeenCalled()
    expect(pending.ids().size).toBe(0)
  })

  it('commit sends exactly once, even with the timer still to fire', async () => {
    const pending = createPendingDeletes(WINDOW)
    const send = vi.fn(async () => undefined)
    pending.schedule('a', { send })
    await Promise.all([pending.commit('a'), pending.commit('a')])
    await vi.advanceTimersByTimeAsync(WINDOW)
    expect(send).toHaveBeenCalledOnce()
  })

  it('stays hidden until the request settles', async () => {
    const pending = createPendingDeletes(WINDOW)
    const request = deferred()
    pending.schedule('a', { send: () => request.promise })
    const done = pending.commit('a')
    expect(pending.ids().has('a')).toBe(true)
    request.resolve()
    await done
    expect(pending.ids().has('a')).toBe(false)
  })

  it('cannot be undone once the request is sent, and says so', async () => {
    const pending = createPendingDeletes(WINDOW)
    const request = deferred()
    pending.schedule('a', { send: () => request.promise })
    const done = pending.commit('a')
    expect(pending.undo('a')).toBe(false)
    expect(pending.ids().has('a')).toBe(true)
    request.resolve()
    await done
  })

  it('undo of an id it does not hold says nothing was taken back', () => {
    expect(createPendingDeletes(WINDOW).undo('nope')).toBe(false)
  })

  it('a failed request brings the row back and reports the failure', async () => {
    const pending = createPendingDeletes(WINDOW)
    const onError = vi.fn()
    const error = new Error('boom')
    pending.schedule('a', {
      send: async () => {
        throw error
      },
      onError,
    })
    await pending.commit('a')
    expect(onError).toHaveBeenCalledWith(error)
    expect(pending.ids().size).toBe(0)
  })

  it('flushAll sends everything pending at once, tells each it was sent, and survives a failure', async () => {
    const pending = createPendingDeletes(WINDOW)
    const first = vi.fn(async () => {
      throw new Error('boom')
    })
    const second = vi.fn(async () => undefined)
    const onSent = vi.fn()
    pending.schedule('a', { send: first, onSent })
    pending.schedule('b', { send: second, onSent })
    pending.flushAll()
    expect(first).toHaveBeenCalledOnce()
    expect(second).toHaveBeenCalledOnce()
    expect(onSent).toHaveBeenCalledTimes(2)
    await vi.advanceTimersByTimeAsync(WINDOW)
    expect(first).toHaveBeenCalledOnce()
  })

  it('tells subscribers on every change, and gives a new set each time', async () => {
    const pending = createPendingDeletes(WINDOW)
    const listener = vi.fn()
    pending.subscribe(listener)
    const empty = pending.ids()
    expect(pending.ids()).toBe(empty)
    pending.schedule('a', { send: async () => undefined })
    expect(pending.ids()).not.toBe(empty)
    pending.undo('a')
    pending.schedule('b', { send: async () => undefined })
    await pending.commit('b')
    expect(listener).toHaveBeenCalledTimes(4)
  })

  it('stops telling a subscriber that left', () => {
    const pending = createPendingDeletes(WINDOW)
    const listener = vi.fn()
    pending.subscribe(listener)()
    pending.schedule('a', { send: async () => undefined })
    expect(listener).not.toHaveBeenCalled()
  })
})
