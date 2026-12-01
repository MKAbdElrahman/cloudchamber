import { createContext, useContext } from 'react'

export type UploadsApi = {
  /** Starts an upload that carries on after the page that started it is gone. */
  start(options: { file: File; projectId: string; convert: boolean }): void
}

export const UploadsContext = createContext<UploadsApi | null>(null)

export function useUploads(): UploadsApi {
  const api = useContext(UploadsContext)
  if (!api) throw new Error('Uploads are used outside UploadProvider')
  return api
}
