import { documentOf, type Conversion, type PreviewFile } from '@/features/conversion'
import { faceFileName, knownMediaName, mediaKindOf, type SourceMediaKind } from '@/shared/media'
import type { ProjectFile } from '@/features/projects'
import { WORKSPACE_PATHS } from '@/shared/layout'


/** What a row is: a recording someone added, or the document a conversion wrote from it. */
export type EntryType = 'recording' | 'document'

/** One file in the folder. A recording and the document made from it are two rows, as two files are. */
export interface FileEntry extends Record<string, unknown> {
  id: string
  type: EntryType
  name: string
  /** The recording's own file, for a recording row. */
  fileId?: string
  /** The conversion: its state for a recording row, its output for a document row. */
  conversion?: Conversion
  /** The conversion's page, for a file a conversion made or is making. */
  href?: string
  date?: string
  kind: SourceMediaKind
}

/** The project's files as rows: every recording, and every document a conversion wrote, sorted by name. */
export function projectEntries(projectId: string, conversions: Conversion[], files: ProjectFile[]): FileEntry[] {
  const sources = files.filter((file) => file.kind === 'source')
  const conversionByFile = new Map(conversions.filter((conversion) => conversion.fileId).map((conversion) => [conversion.fileId!, conversion]))
  const sourceIds = new Set(sources.map((source) => source.id))

  const recordings = sources.map((source): FileEntry => {
    const conversion = conversionByFile.get(source.id)
    return {
      id: source.id,
      type: 'recording',
      name: faceFileName({ face: 'video', fileName: source.name, recordingName: source.name, date: source.dateCreated }),
      fileId: source.id,
      conversion,
      href: conversion ? WORKSPACE_PATHS.conversion(projectId, conversion.id) : undefined,
      date: source.dateCreated,
      kind: mediaKindOf(source.name, source.name),
    }
  })

  // A conversion whose recording is not listed still shows its recording, so its state is not lost.
  const orphans = conversions
    .filter((conversion) => conversion.fileId && !sourceIds.has(conversion.fileId))
    .map((conversion): FileEntry => ({
      id: conversion.fileId!,
      type: 'recording',
      name: conversion.fileName || 'Recording',
      fileId: conversion.fileId,
      conversion,
      href: WORKSPACE_PATHS.conversion(projectId, conversion.id),
      date: conversion.dateCreated,
      kind: mediaKindOf(conversion.fileName, undefined),
    }))

  const documents = conversions.flatMap((conversion): FileEntry[] => {
    const source = conversion.fileId ? sources.find((item) => item.id === conversion.fileId) : undefined
    const media = knownMediaName(conversion.fileName, source?.name)
    const document = documentOf(conversion, media ?? undefined)
    if (!document) return []
    return [
      {
        id: conversion.id,
        type: 'document',
        name: faceFileName({ face: 'document', fileName: conversion.fileName, recordingName: source?.name, documentName: document.name, date: conversion.dateUpdated ?? conversion.dateCreated }),
        conversion,
        href: WORKSPACE_PATHS.conversion(projectId, conversion.id),
        date: conversion.dateUpdated ?? conversion.dateCreated,
        kind: mediaKindOf(conversion.fileName, source?.name),
      },
    ]
  })

  // Sorted by name, as a folder is, so a recording and its document sit together.
  return [...recordings, ...orphans, ...documents].sort((a, b) => a.name.localeCompare(b.name))
}

/**
 * The rows without the files being deleted: a recording whose delete can still
 * be taken back, and the document made from it, which goes with it.
 */
export function withoutDeleted(entries: FileEntry[], hidden: ReadonlySet<string>): FileEntry[] {
  if (hidden.size === 0) return entries
  return entries.filter((entry) => {
    const fileId = entry.fileId ?? entry.conversion?.fileId
    return !fileId || !hidden.has(fileId)
  })
}

/** What the file viewer needs to open a row. */
export function toPreview(entry: FileEntry): PreviewFile {
  return {
    id: entry.id,
    type: entry.type,
    name: entry.name,
    kind: entry.kind,
    fileId: entry.fileId,
    conversion: entry.conversion,
    date: entry.date,
    infoHref: entry.href,
  }
}

