/** A modelo 036 that declares a legal entity inactive (casillas 140-141) without dissolving it. */
export type InactivityRequest = {
  readonly nif: string
  /** Fecha efectiva del cese (casilla 141), DD/MM/YYYY. */
  readonly fecha: string
  readonly lugar: string
  readonly firmado: string
  readonly calidad: string
  /** Fill the form and press "Validar declaración" at the AEAT; files nothing. */
  readonly validate: boolean
  readonly confirm: boolean
  /** Directory the filed 036 is saved in. */
  readonly out?: string | undefined
}
