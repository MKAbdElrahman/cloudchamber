import { createContext, use } from 'react'

import type { PreviewFile } from '@/features/conversion'

/** A file's kind, for how it opens: a document to read, a video or audio to play. */
export type OpenerKind = 'document' | 'video' | 'audio'

export function openerKind(file: Pick<PreviewFile, 'type' | 'kind'>): OpenerKind {
  if (file.type === 'document') return 'document'
  return file.kind === 'audio' ? 'audio' : 'video'
}

/** The files one opener moves through, and the one it shows. */
export type OpenSet = { items: PreviewFile[]; index: number }

export type FileOpenerApi = {
  /**
   * Open `items[index]` in the dialog made for its kind. Previous and next
   * move only through the files of the same kind in `items`.
   */
  openFile: (items: PreviewFile[], index: number) => void
  /** Whether this file is the one open. */
  isOpen: (fileId: string) => boolean
}

export const FileOpenerContext = createContext<FileOpenerApi | null>(null)

/** The file openers, from anywhere in the signed-in app. */
export function useFileOpener(): FileOpenerApi {
  const api = use(FileOpenerContext)
  if (!api) throw new Error('useFileOpener needs a FileOpenerProvider')
  return api
}
