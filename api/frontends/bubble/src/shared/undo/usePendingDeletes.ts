import { useEffect, useState, useSyncExternalStore } from 'react'

import { createPendingDeletes } from './pendingDeletes'

/**
 * A page's undoable deletes. `hidden` is what to leave out of the list while a
 * delete can still be taken back, for `undoWindow` milliseconds. Leaving the
 * page, hiding the tab or closing it sends every delete still waiting, so none
 * is dropped silently; each is told through its `onSent`, so its offer to undo
 * goes with it.
 */
export function usePendingDeletes(undoWindow: number) {
  const [pending] = useState(() => createPendingDeletes(undoWindow))
  const hidden = useSyncExternalStore(pending.subscribe, pending.ids)

  useEffect(() => {
    const flush = () => pending.flushAll()
    const flushIfHidden = () => {
      if (document.visibilityState === 'hidden') flush()
    }
    // A tab can be closed from the background with no further event, so hiding it is the last sure moment.
    document.addEventListener('visibilitychange', flushIfHidden)
    window.addEventListener('pagehide', flush)
    return () => {
      document.removeEventListener('visibilitychange', flushIfHidden)
      window.removeEventListener('pagehide', flush)
      flush()
    }
  }, [pending])

  return { hidden, schedule: pending.schedule, undo: pending.undo }
}
