import { createContext, use } from 'react'

import type { PreviewFile } from '@/features/conversion'

/** A file's kind, for how it opens: a document to read, a video or audio to play. */
export type OpenerKind = 'document' | 'video' | 'audio'

export function openerKind(file: Pick<PreviewFile, 'type' | 'kind'>): OpenerKind {
  if (file.type === 'document') return 'document'
  return file.kind === 'audio' ? 'audio' : 'video'
}

export type FileOpenerApi = {
  /** Open the file in the dialog made for its kind. */
  openFile: (file: PreviewFile) => void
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
