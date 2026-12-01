import { useMutation, useQueryClient } from '@tanstack/react-query'

import { createConversion } from './api'
import type { Conversion } from './types'

/**
 * Start a conversion of one recording, and refresh what lists it. Every place
 * that starts one goes through here, so they all cache and refresh the same way.
 */
export function useCreateConversion(token: string, projectId: string, options: { onSuccess?: (created: Conversion) => void } = {}) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (fileId: string) => createConversion(token, projectId, fileId, `ui-${crypto.randomUUID()}`),
    onSuccess: async (created) => {
      queryClient.setQueryData(['conversion', created.id], created)
      await queryClient.invalidateQueries({ queryKey: ['conversions', projectId] })
      await queryClient.invalidateQueries({ queryKey: ['project-files', projectId] })
      options.onSuccess?.(created)
    },
  })
}
