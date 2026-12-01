/** One delete a person can still take back. */
export type PendingDelete = {
  /** The request that deletes it. */
  send: () => Promise<void>
  /** Called when the request goes, so the offer to undo can be withdrawn. */
  onSent?: () => void
  /** Called if the request fails. The item is shown again by then. */
  onError?: (error: unknown) => void
}

/**
 * Deletes a person can still take back. An item is hidden the moment its delete
 * is scheduled; the request goes when the undo window closes, or sooner on
 * `commit`. The window is kept here, not by the toast that offers Undo: a toast
 * pauses while the window is in the background and can be pushed off screen,
 * and a delete must not wait on either.
 */
export type PendingDeletes = {
  /** Hides `id` and holds its request for the undo window. */
  schedule(id: string, held: PendingDelete): void
  /** Takes a delete back. False if there was nothing to take back: it was already sent. */
  undo(id: string): boolean
  /**
   * Sends the request now, once. The item stays hidden until it settles, and
   * comes back if it fails. Resolves either way; a failure goes to `onError`.
   */
  commit(id: string): Promise<void>
  /** Sends every delete still held, without waiting. For when the page goes away. */
  flushAll(): void
  /** The hidden ids. The same set until it changes, so a store hook can compare it. */
  ids(): ReadonlySet<string>
  subscribe(listener: () => void): () => void
}

type Held = PendingDelete & { timer: ReturnType<typeof setTimeout>; sent?: Promise<void> }

/** `undoWindow` is how long a delete can be taken back, in milliseconds. */
export function createPendingDeletes(undoWindow: number): PendingDeletes {
  const held = new Map<string, Held>()
  const listeners = new Set<() => void>()
  let snapshot: ReadonlySet<string> = new Set()

  function changed() {
    snapshot = new Set(held.keys())
    for (const listener of listeners) listener()
  }

  function commit(id: string): Promise<void> {
    const entry = held.get(id)
    if (!entry) return Promise.resolve()
    if (entry.sent) return entry.sent
    clearTimeout(entry.timer)
    entry.onSent?.()
    entry.sent = entry
      .send()
      .catch((error: unknown) => {
        // Shown again before the failure is reported.
        held.delete(id)
        changed()
        entry.onError?.(error)
      })
      .then(() => {
        if (held.delete(id)) changed()
      })
    return entry.sent
  }

  return {
    schedule(id, entry) {
      // Already hidden and waiting: the first delete stands.
      if (held.has(id)) return
      held.set(id, { ...entry, timer: setTimeout(() => void commit(id), undoWindow) })
      changed()
    },
    undo(id) {
      const entry = held.get(id)
      if (!entry || entry.sent) return false
      clearTimeout(entry.timer)
      held.delete(id)
      changed()
      return true
    },
    commit,
    flushAll() {
      for (const id of [...held.keys()]) void commit(id)
    },
    ids: () => snapshot,
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
