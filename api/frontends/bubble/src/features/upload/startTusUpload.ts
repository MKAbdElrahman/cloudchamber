import * as tus from 'tus-js-client'

import { env } from '@/shared/config'

import { fileIdFromUploadUrl } from './sourceRef'

type StartTusUploadOptions = {
  token: string
  projectId: string
  file: File
  /** How far it has got, 0 to 100. */
  onProgress: (percent: number) => void
}

/**
 * Uploads one file to the project with tus (resumable). `done` resolves with
 * the new file's id; `abort` stops the upload and discards what was sent, and
 * `done` then never settles.
 */
export function startTusUpload({ token, projectId, file, onProgress }: StartTusUploadOptions): { done: Promise<string>; abort: () => void } {
  let transfer: tus.Upload | null = null
  const done = new Promise<string>((resolve, reject) => {
    const upload = new tus.Upload(file, {
      endpoint: env.tusdEndpoint,
      retryDelays: [0, 1000, 3000, 5000, 10000],
      metadata: { filename: file.name, filetype: file.type || 'application/octet-stream', projectId },
      headers: { Authorization: `Bearer ${token}` },
      onProgress: (sent, total) => {
        if (total > 0) onProgress((sent / total) * 100)
      },
      onError: (error) => reject(error),
      onSuccess: () => {
        const fileId = upload.url ? fileIdFromUploadUrl(upload.url) : null
        if (fileId) resolve(fileId)
        else reject(new Error("The upload finished, but the server did not return the recording's id. Upload it again."))
      },
    })
    transfer = upload
    void upload
      .findPreviousUploads()
      // Not being able to look for an earlier attempt only means starting over.
      .catch(() => [])
      .then((previous) => {
        if (previous.length) upload.resumeFromPreviousUpload(previous[0])
        upload.start()
      })
  })
  return {
    done,
    abort: () => {
      void transfer?.abort(true).catch(() => undefined)
    },
  }
}
