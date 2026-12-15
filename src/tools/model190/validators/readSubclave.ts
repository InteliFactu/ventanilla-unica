/** `00` under A, which has no subclave; two digits are mandatory under L. */
export const readSubclave = (
  clave: 'A' | 'G' | 'L',
  value: string | undefined,
): string => {
  const subclave = (value ?? '').trim()
  if (clave === 'A') return '00'
  if (clave === 'G' && subclave !== '01')
    throw new Error('modelo 190: only subclave 01 is supported under G')
  if (!/^\d{2}$/.test(subclave))
    throw new Error(`modelo 190: clave L needs a two-digit subclave`)
  return subclave
}
