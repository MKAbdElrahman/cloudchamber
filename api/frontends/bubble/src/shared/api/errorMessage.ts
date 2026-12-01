/** What went wrong, in words a person can read: the error's own message, or a plain fallback. */
export function errorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  return error instanceof Error && error.message.trim() ? error.message : fallback
}
