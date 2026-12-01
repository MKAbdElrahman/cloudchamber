/** Milliseconds from `start` to `end`, or nothing when either is missing, unreadable, or the span runs backwards. */
export function spanMs(start: string | undefined, end: string | undefined): number | undefined {
  if (!start || !end) return undefined
  const from = Date.parse(start)
  const to = Date.parse(end)
  if (!Number.isFinite(from) || !Number.isFinite(to) || to < from) return undefined
  return to - from
}

/** A span a person reads at a glance: <0.1 s, 0.4 s, 12 s, 3 min 12 s, 1 h 4 min. */
export function formatDuration(ms: number): string {
  if (ms < 50) return '<0.1 s'
  if (ms < 10_000) {
    const tenths = Math.round(ms / 100) / 10
    return Number.isInteger(tenths) ? `${tenths} s` : `${tenths.toFixed(1)} s`
  }
  const seconds = Math.round(ms / 1000)
  if (seconds < 60) return `${seconds} s`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) {
    const rest = seconds % 60
    return rest ? `${minutes} min ${rest} s` : `${minutes} min`
  }
  const hours = Math.floor(minutes / 60)
  const restMinutes = minutes % 60
  return restMinutes ? `${hours} h ${restMinutes} min` : `${hours} h`
}
