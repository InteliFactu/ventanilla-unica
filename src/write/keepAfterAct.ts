import type { AfterAct } from './types/AfterAct'

/**
 * Run a download or a save that follows a completed act. Its failure comes
 * back as `saveError` for the receipt, never as an exception: that would hide
 * that the act is done, and the registry number or CSV already obtained.
 */
export const keepAfterAct = async <T extends object>(
  step: () => Promise<T>,
): Promise<AfterAct<T>> => {
  try {
    return await step()
  } catch (error) {
    const saveError = `the act is done; do not repeat it. A later step failed: ${error instanceof Error ? error.message : String(error)}`
    return { saveError } as AfterAct<T>
  }
}
