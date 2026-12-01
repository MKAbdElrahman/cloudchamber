import { knownMediaName } from '@/shared/media'

import type { DocumentFormat } from './documentBody'

import type { Conversion } from './types'
import { documentFormat, readableOutput } from './workflows'

/** The document a conversion wrote, as a file in the project. */
export type ConversionDocument = {
  id: string
  conversionId: string
  format: DocumentFormat
  /** Name in the project, as a file. */
  name: string
  /** The recording it was made from, when the conversion recorded one. */
  sourceName?: string
  fileId: string
  dateUpdated?: string
}

/**
 * File name for the project. A recording named week-03.mp4 makes week-03.md.
 * An opaque upload id keeps the document's own name.
 */
function documentFileName(fileName: string | undefined, documentName: string | undefined, mediaName?: string): string {
  const extension = documentFormat(documentName) === 'pdf' ? 'pdf' : 'md'
  const media = knownMediaName(fileName, mediaName)
  if (media) return `${media.replace(/\.[^.]+$/, '')}.${extension}`
  const stored = documentName?.trim()
  if (stored) return stored
  return `document.${extension}`
}

/** The document a conversion has written, or nothing until its workflow's readable output exists. */
export function documentOf(
  conversion: Pick<Conversion, 'id' | 'workflow' | 'outputs' | 'fileName' | 'dateUpdated'>,
  mediaName?: string,
): ConversionDocument | undefined {
  const output = readableOutput(conversion)
  if (!output) return undefined
  const named = knownMediaName(undefined, mediaName) ?? undefined
  return {
    id: `${conversion.id}:document`,
    conversionId: conversion.id,
    format: documentFormat(output.name),
    name: documentFileName(conversion.fileName, output.name, named),
    sourceName: named ?? knownMediaName(conversion.fileName) ?? undefined,
    fileId: output.fileId,
    dateUpdated: conversion.dateUpdated,
  }
}
