import { useCallback, useMemo, useState, type ReactNode } from 'react'

import type { PreviewFile } from '@/features/conversion'

import { FileDialog } from './FileDialog'
import { FileOpenerContext, type FileOpenerApi } from './fileOpenerContext'

/** Opens a file in the Astryx dialog made for it (see FileDialog). One file is open at a time. */
export function FileOpenerProvider({ token, children }: { token: string; children: ReactNode }) {
  const [file, setFile] = useState<PreviewFile | null>(null)

  const close = useCallback(() => setFile(null), [])

  const api = useMemo<FileOpenerApi>(() => ({ openFile: setFile, isOpen: (fileId) => file?.id === fileId }), [file])

  return (
    <FileOpenerContext value={api}>
      {children}
      <FileDialog token={token} file={file} onClose={close} />
    </FileOpenerContext>
  )
}
