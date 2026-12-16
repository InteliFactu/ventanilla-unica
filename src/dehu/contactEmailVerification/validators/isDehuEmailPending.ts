/** Status 0: added and waiting for the code DEHU mailed to it (3 is deactivated). */
export const isDehuEmailPending = (status: unknown): boolean =>
  status === 0 || status === '0'
