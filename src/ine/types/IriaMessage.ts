/** One PrimeFaces message of IRIA: how serious it is and its text. */
export type IriaMessage = {
  readonly severity: 'error' | 'info' | 'warn'
  readonly text: string
}
