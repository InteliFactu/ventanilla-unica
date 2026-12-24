/** True for the "Estado Actual" of a power its apoderado has confirmed; "Sin confirmar" and anything unknown are not. */
export const isConfirmedPowerState = (state: string): boolean =>
  /^confirmad[oa]\b/i.test(state.trim())
