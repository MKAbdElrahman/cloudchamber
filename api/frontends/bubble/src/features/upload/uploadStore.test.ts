import { describe, expect, it, vi } from 'vitest'

import { createUploadStore } from './uploadStore'

const file = { id: 'u1', name: 'week-03.mp4', projectId: 'p1' }

describe('createUploadStore', () => {
  it('a new upload starts at 0 and is active', () => {
    const store = createUploadStore()
    store.add(file)
    expect(store.get('u1')).toEqual({ ...file, progress: 0, state: 'uploading' })
    expect(store.hasActive()).toBe(true)
  })

  it('progress updates the entry', () => {
    const store = createUploadStore()
    store.add(file)
    store.progress('u1', 40)
    expect(store.get('u1')?.progress).toBe(40)
  })

  it('a failed upload keeps its error and is no longer active', () => {
    const store = createUploadStore()
    store.add(file)
    store.finish('u1', 'failed', 'boom')
    expect(store.get('u1')).toMatchObject({ state: 'failed', error: 'boom' })
    expect(store.hasActive()).toBe(false)
  })

  it('a canceled upload is no longer active', () => {
    const store = createUploadStore()
    store.add(file)
    store.finish('u1', 'canceled')
    expect(store.hasActive()).toBe(false)
  })

  it('progress after finish is ignored', () => {
    const store = createUploadStore()
    store.add(file)
    store.finish('u1', 'done')
    store.progress('u1', 10)
    expect(store.get('u1')).toMatchObject({ state: 'done', progress: 100 })
  })

  it('the first ending stands: a cancel is not overwritten by a late failure', () => {
    const store = createUploadStore()
    store.add(file)
    store.finish('u1', 'canceled')
    store.finish('u1', 'failed', 'aborted')
    expect(store.get('u1')?.state).toBe('canceled')
  })

  it('one upload ending leaves another active', () => {
    const store = createUploadStore()
    store.add(file)
    store.add({ ...file, id: 'u2' })
    store.finish('u1', 'done')
    expect(store.hasActive()).toBe(true)
  })

  it('remove drops the entry', () => {
    const store = createUploadStore()
    store.add(file)
    store.remove('u1')
    expect(store.get('u1')).toBeUndefined()
    expect(store.hasActive()).toBe(false)
  })

  it('tells subscribers on each change, with a new entry object', () => {
    const store = createUploadStore()
    const listener = vi.fn()
    store.subscribe(listener)
    store.add(file)
    const before = store.get('u1')
    store.progress('u1', 5)
    expect(store.get('u1')).not.toBe(before)
    expect(listener).toHaveBeenCalledTimes(2)
  })

  it('ignores progress and endings for an upload it does not hold', () => {
    const store = createUploadStore()
    const listener = vi.fn()
    store.subscribe(listener)
    store.progress('nope', 5)
    store.finish('nope', 'done')
    expect(listener).not.toHaveBeenCalled()
  })
})
