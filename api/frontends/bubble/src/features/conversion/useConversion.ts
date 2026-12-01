import { useQuery } from '@tanstack/react-query'

import { LIVE_RUN_INTERVAL_MS } from '@/shared/runs'

import { loadConversion, isConversionMoving } from './loadConversion'
import { readCachedConversion } from './conversionCache'

/** One job. While its run is moving, the page reads it again every second. */
export function useConversion(token: string, jobId: string | null) {
  return useQuery({
    queryKey: ['conversion', jobId],
    queryFn: () => loadConversion(token, jobId!),
    enabled: Boolean(jobId),
    initialData: () => (jobId ? readCachedConversion(jobId) : undefined),
    staleTime: 0,
    refetchOnMount: 'always',
    placeholderData: (previous) => previous,
    refetchInterval: (query) => (query.state.data && !isConversionMoving(query.state.data) ? false : LIVE_RUN_INTERVAL_MS),
  })
}
