export type UploadState = 'uploading' | 'done' | 'failed' | 'canceled'

/** One upload, from the moment it starts until its notice is dismissed. */
export type UploadEntry = {
  id: string
  name: string
  projectId: string
  /** 0 to 100. */
  progress: number
  state: UploadState
  /** Why it failed, for a person. */
  error?: string
}

/**
 * The uploads in flight, kept outside any page so one outlives the dialog that
 * started it. An entry is replaced, never changed, so a store hook sees it move.
 */
export type UploadStore = {
  add(entry: Pick<UploadEntry, 'id' | 'name' | 'projectId'>): void
  progress(id: string, percent: number): void
  /** Ends an upload. The first ending stands; a later one is ignored. */
  finish(id: string, state: Exclude<UploadState, 'uploading'>, error?: string): void
  remove(id: string): void
  get(id: string): UploadEntry | undefined
  /** Whether any upload is still sending. */
  hasActive(): boolean
  subscribe(listener: () => void): () => void
}

export function createUploadStore(): UploadStore {
  const entries = new Map<string, UploadEntry>()
  const listeners = new Set<() => void>()

  function set(entry: UploadEntry) {
    entries.set(entry.id, entry)
    for (const listener of listeners) listener()
  }

  /** The entry, only while it is still sending. */
  function sending(id: string): UploadEntry | undefined {
    const entry = entries.get(id)
    return entry?.state === 'uploading' ? entry : undefined
  }

  return {
    add(entry) {
      set({ ...entry, progress: 0, state: 'uploading' })
    },
    progress(id, percent) {
      const entry = sending(id)
      if (entry) set({ ...entry, progress: percent })
    },
    finish(id, state, error) {
      const entry = sending(id)
      if (entry) set({ ...entry, state, error, progress: state === 'done' ? 100 : entry.progress })
    },
    remove(id) {
      if (!entries.delete(id)) return
      for (const listener of listeners) listener()
    },
    get: (id) => entries.get(id),
    hasActive: () => [...entries.values()].some((entry) => entry.state === 'uploading'),
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
