/** Whether an expediente's state says the declaration is withdrawn. */
export const isWithdrawnEstado = (estado: string | undefined): boolean =>
  /\bbaja\b/i.test(estado ?? '')
