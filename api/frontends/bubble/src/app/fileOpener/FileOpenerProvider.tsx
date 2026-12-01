import { useCallback, useMemo, useState, type ReactNode } from 'react'

import type { PreviewFile } from '@/features/conversion'

import { FileDialog } from './FileDialog'
import { FileOpenerContext, openerKind, type FileOpenerApi, type OpenSet } from './fileOpenerContext'

/** Opens a file in the Astryx dialog made for it (see FileDialog). One file is open at a time. */
export function FileOpenerProvider({ token, children }: { token: string; children: ReactNode }) {
  const [set, setSet] = useState<OpenSet | null>(null)

  const openFile = useCallback((items: PreviewFile[], index: number) => {
    const chosen = items[index]
    if (!chosen) return
    const kind = openerKind(chosen)
    const sameKind = items.filter((item) => openerKind(item) === kind)
    setSet({ items: sameKind, index: sameKind.indexOf(chosen) })
  }, [])

  const show = useCallback((index: number) => {
    setSet((current) => (current && index >= 0 && index < current.items.length ? { ...current, index } : current))
  }, [])

  const close = useCallback(() => setSet(null), [])

  const api = useMemo<FileOpenerApi>(
    () => ({ openFile, isOpen: (fileId) => set?.items[set.index]?.id === fileId }),
    [set, openFile],
  )

  return (
    <FileOpenerContext value={api}>
      {children}
      <FileDialog token={token} set={set} onShow={show} onClose={close} />
    </FileOpenerContext>
  )
}
