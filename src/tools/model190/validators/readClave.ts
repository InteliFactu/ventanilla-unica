/** The clave de percepción; only A, G and L are written by this tool. */
export const readClave = (value: string | undefined): 'A' | 'G' | 'L' => {
  const clave = (value ?? '').trim().toUpperCase()
  if (clave === 'A' || clave === 'G' || clave === 'L') return clave
  throw new Error(
    `modelo 190: clave "${clave}" is not supported; only A, G and L are`,
  )
}
