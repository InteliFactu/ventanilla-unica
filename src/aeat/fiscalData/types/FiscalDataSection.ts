/** One table of the fiscal data page: its title, its header cells and its rows as printed. */
export type FiscalDataSection = {
  readonly title: string
  readonly columns: readonly string[]
  readonly rows: readonly (readonly string[])[]
}
