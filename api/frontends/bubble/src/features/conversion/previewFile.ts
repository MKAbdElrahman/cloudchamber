import { mediaLabel, type SourceMediaKind } from '@/shared/media'

import type { Conversion } from './types'

/** One file a person can open: a recording, or the document a conversion wrote. Never both. */
export type PreviewFile = {
  /** Unique among the files of a folder. */
  id: string
  type: 'recording' | 'document'
  name: string
  kind: SourceMediaKind
  /** The recording's file, for a recording. */
  fileId?: string
  /** The conversion that wrote it, for a document. */
  conversion?: Conversion
  date?: string
  /** The file's Info page: its conversion's steps and properties. */
  infoHref?: string
}

/** A file's kind in words: "Document", or the recording's medium. */
export function fileKindLabel(file: Pick<PreviewFile, 'type' | 'kind'>): string {
  return file.type === 'document' ? 'Document' : mediaLabel(file.kind)
}
