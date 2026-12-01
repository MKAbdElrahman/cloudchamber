import { describe, expect, it } from 'vitest'

import { documentOf } from './documents'
import type { Conversion } from './types'

type DocumentSource = Parameters<typeof documentOf>[0]

function conversion(partial: Partial<DocumentSource> & { document?: { fileId: string; name?: string } }): DocumentSource {
  const { document, ...rest } = partial
  return {
    id: 'conversion-1',
    workflow: 'media2doc',
    outputs: document ? [{ role: 'document', label: 'Document', ...document }] : [],
    ...rest,
  } satisfies Pick<Conversion, 'id' | 'workflow' | 'outputs'>
}

describe('documentOf', () => {
  it('names the document after the recording, as a file in the project', () => {
    const document = documentOf(
      conversion({
        fileName: 'week-03.mp4',
        dateUpdated: '2026-11-10T18:00:00Z',
        document: { fileId: 'file-1', name: 'week-03.md' },
      }),
    )
    expect(document).toEqual({
      id: 'conversion-1:document',
      conversionId: 'conversion-1',
      format: 'markdown',
      name: 'week-03.md',
      sourceName: 'week-03.mp4',
      fileId: 'file-1',
      dateUpdated: '2026-11-10T18:00:00Z',
    })
  })

  it('names a pdf document from the recording', () => {
    const document = documentOf(conversion({ fileName: 'week-03.mp4', document: { fileId: 'file-pdf', name: 'week-03.pdf' } }))
    expect(document).toMatchObject({ format: 'pdf', name: 'week-03.pdf' })
  })

  it('keeps the document name when the recording has no file name', () => {
    const document = documentOf(
      conversion({ fileName: '04595d1b-6c37-4fdb-959a-a326597a82d4', document: { fileId: 'file-3', name: 'document.md' } }),
    )
    expect(document?.name).toBe('document.md')
  })

  it('has nothing until the conversion has written its document', () => {
    expect(documentOf(conversion({}))).toBeUndefined()
  })

  it('has nothing for a workflow that does not say which output a person reads', () => {
    expect(documentOf(conversion({ workflow: 'unknown', document: { fileId: 'file-1' } }))).toBeUndefined()
  })
})
