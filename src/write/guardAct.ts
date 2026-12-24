/**
 * Run a request with legal effect and the reading of its answer. Once the
 * request is out, a failure does not prove that nothing happened, so the error
 * carries `advice`: that the act may be done and what to check before a retry.
 */
export const guardAct = async <T>(
  advice: string,
  act: () => Promise<T>,
): Promise<T> => {
  try {
    return await act()
  } catch (error) {
    throw new Error(
      `${advice} (cause: ${error instanceof Error ? error.message : String(error)})`,
      { cause: error },
    )
  }
}
