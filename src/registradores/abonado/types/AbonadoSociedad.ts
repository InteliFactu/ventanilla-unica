/** `site/api/validate/sociedad`: the census and registry check the sign-up form runs on the company NIF. */
export type AbonadoSociedad = {
  readonly name: string
  readonly valid: boolean
  readonly typesAllowed: readonly {
    readonly code: string
    readonly value: string
  }[]
  readonly cargosAllowed: readonly {
    readonly code: string
    readonly value: string
  }[]
}
