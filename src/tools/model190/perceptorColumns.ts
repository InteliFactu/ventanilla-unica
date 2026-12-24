/** The columns of the modelo 190 perceptor CSV, in any order, and whether the header must name them. */
export const perceptorColumns: ReadonlyMap<string, boolean> = new Map([
  ['nif', true],
  ['nombre', true],
  ['provincia', true],
  ['clave', true],
  ['subclave', false],
  ['percepcion', true],
  ['retencion', true],
  ['gastos', false],
  ['nacimiento', false],
  ['situacion', false],
  ['contrato', false],
])
