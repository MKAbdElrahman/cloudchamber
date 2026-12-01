import { isRunMoving } from '@/shared/runs'

import { getConversion } from './api'
import { writeCachedConversion } from './conversionCache'
import type { Conversion } from './types'

/** Fetch one job and keep the session copy. Callers do not touch the cache. */
export async function loadConversion(token: string, jobId: string): Promise<Conversion> {
  const job = await getConversion(token, jobId)
  writeCachedConversion(job)
  return job
}

/** A job is worth reading again while its run is moving. */
export function isConversionMoving(job: Conversion): boolean {
  return isRunMoving(job.run)
}
